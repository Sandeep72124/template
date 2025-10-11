"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { MoreVertical, Search } from "lucide-react";
import jsPDF from "jspdf";
import dynamic from "next/dynamic";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ✅ Define types
interface DeviceData {
  deviceId: string;
  time?: string;
  BOD?: number;
  COD?: number;
  TSS?: number;
  pH?: number;
  Temp?: number;
  RSSI?: number;
}

interface ParameterOption {
  value: string;
  label: string;
  color: string;
}

export default function Dashboard() {
  const [data, setData] = useState<DeviceData[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedParams, setSelectedParams] = useState<ParameterOption[]>([
    { value: "BOD", label: "BOD", color: "#d3103a" },
  ]);

  const Select = dynamic(() => import("react-select"), { ssr: false });

  // ✅ Fetch data from backend every 15 seconds
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:4000/devices");
        const apiData = await res.json();
        console.log("📡 API Response:", apiData);
        setData(Array.isArray(apiData) ? apiData : []);
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  // 🕒 Determine Active / Inactive
  const getStatus = (lastTime?: string) => {
    if (!lastTime) return "Inactive";
    const diff = (Date.now() - new Date(lastTime).getTime()) / 1000;
    return diff < 60 ? "Active" : "Inactive";
  };

  // 🧠 Latest entry per device
  const latestDeviceData: [string, DeviceData][] = Object.entries(
    data.reduce((acc, entry: DeviceData) => {
      const { deviceId, time } = entry;
      acc[deviceId] = acc[deviceId]
        ? new Date(time ?? "") > new Date(acc[deviceId].time ?? "")
          ? entry
          : acc[deviceId]
        : entry;
      return acc;
    }, {} as Record<string, DeviceData>)
  );

  // 🧮 Count active vs inactive
  const activeCount = latestDeviceData.filter(
    ([, device]) => getStatus(device.time) === "Active"
  ).length;

  const inactiveCount = latestDeviceData.filter(
    ([, device]) => getStatus(device.time) === "Inactive"
  ).length;

  // 🎨 Parameters for dropdown
  const parameters: ParameterOption[] = [
    { value: "BOD", label: "BOD", color: "#d3103a" },
    { value: "COD", label: "COD", color: "#1450d3" },
    { value: "TSS", label: "TSS", color: "#088837" },
    { value: "pH", label: "pH", color: "#eb980a" },
    { value: "Temp", label: "Temperature", color: "#852bda" },
  ];

  // 🧾 Export CSV
  const handleDownloadCSV = () => {
    if (!data.length) return alert("No data available!");
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((r) => Object.values(r).join(","));
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "graph-data.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // 🧾 Export PDF
  const handleDownloadPDF = () => {
    if (!data.length) return alert("No data available!");
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Graph Data Report", 20, 20);
    let y = 40;
    data.forEach((r) => {
      doc.text(
        `${r.time ?? "N/A"} → BOD: ${r.BOD ?? "-"}, COD: ${r.COD ?? "-"}, TSS: ${r.TSS ?? "-"}, pH: ${r.pH ?? "-"}, Temp: ${r.Temp ?? "-"}`,
        20,
        y
      );
      y += 10;
    });
    doc.save("graph-data.pdf");
  };

  // 🔍 Filter devices by ID search
  const searchedDevices = latestDeviceData.filter(([id]) =>
    id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 🧮 Filter selected device data for chart
  const filteredData = selectedDevice
    ? data.filter((d) => d.deviceId === selectedDevice)
    : data;

  // 🕒 Format time for chart display
  const processedData = filteredData.map((d) => ({
    ...d,
    time: d.time ? new Date(d.time).toLocaleTimeString() : "N/A",
  }));

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-60 bg-gray-900 text-white shadow-lg p-6">
        <div className="flex items-center mb-8">
          <Link href="/">
            <Image
              src="/frinso-logo.svg"
              alt="Frinso Tech Logo"
              width={160}
              height={50}
              priority
            />
          </Link>
        </div>
        <nav className="space-y-4">
          {["Overview", "Devices", "Report", "Alert", "Scheduling", "Recharge"].map(
            (item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase()}`}
                className="text-2xl p-2 block hover:text-blue-400"
              >
                {item}
              </Link>
            )
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative p-6">
        {/* Header */}
        <header className="p-4 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg mb-6">
          <h2 className="text-3xl font-bold text-black">Dashboard</h2>
        </header>

        {/* Summary Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-100 border-l-4 border-green-600 rounded-lg p-4 shadow-md hover:scale-105 transform transition-all duration-300">
            <h3 className="text-lg font-semibold text-green-800">Active Devices</h3>
            <p className="text-3xl font-bold text-green-700 mt-2">{activeCount}</p>
          </div>
          <div className="bg-red-100 border-l-4 border-red-600 rounded-lg p-4 shadow-md hover:scale-105 transform transition-all duration-300">
            <h3 className="text-lg font-semibold text-red-800">Inactive Devices</h3>
            <p className="text-3xl font-bold text-red-700 mt-2">{inactiveCount}</p>
          </div>
        </div>

        {/* Search & Device Selector */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-6">
          {/* 🔍 Search box */}
          <div className="flex items-center gap-3 w-full md:w-1/2 bg-white shadow-md rounded-lg p-3 border border-gray-200">
            <Search size={20} className="text-gray-500" />
            <input
              type="text"
              placeholder="Search device by ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-black text-lg"
            />
          </div>

          {/* 📱 Device Dropdown */}
          <div className="w-full md:w-1/2">
            <label className="block text-lg font-semibold text-black mb-2">
              Select Device:
            </label>
            <select
              className="border p-2 rounded-md w-full text-black"
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
            >
              <option value="">All Devices</option>
              {[...new Set(data.map((d) => d.deviceId))].map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>
        </div>
{/* Parameter Selector */}
<div className="mb-6 w-full md:w-1/2">
  <label className="block text-lg font-semibold text-black mb-2">
    Select Parameters:
  </label>
  <Select
    isMulti
    options={parameters}
    value={selectedParams}
    onChange={(selected: any) => setSelectedParams(selected || [])}
    className="text-black"
    styles={{
      multiValueLabel: (base, props) => ({
        ...base,
        color: (props.data as ParameterOption).color,
        fontWeight: "bold",
      }),
      option: (base, props) => ({
        ...base,
        color: (props.data as ParameterOption).color,
      }),
    }}
  />
</div>



        {/* Chart Section */}
        <div className="bg-white shadow rounded-lg p-6 relative">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-semibold text-black">
              Data Variation with Time
            </h3>

            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 text-black rounded-full hover:bg-gray-300"
              >
                <MoreVertical size={20} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border rounded shadow-md z-10">
                  <button
                    onClick={handleDownloadCSV}
                    className="w-full text-left text-black px-4 py-2 hover:bg-blue-300"
                  >
                    Download as CSV
                  </button>
                  <button
                    onClick={handleDownloadPDF}
                    className="w-full text-left text-black px-4 py-2 hover:bg-blue-300"
                  >
                    Download as PDF
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Recharts Line Graph */}
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis  dataKey="time"/>
              <YAxis />
              <Tooltip />
              {selectedParams.map((param) => (
                <Line
                  key={param.value}
                  type="monotone"
                  dataKey={param.value}
                  stroke={param.color}
                  strokeWidth={3}
                  dot={{ r: 2 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
       
{/* Connected Devices Table Section with Pagination */}
<p className="text-2xl mb-4 text-black font-semibold">Connected Devices:</p>

{(() => {
  const itemsPerPage = 5;
  const totalPages = Math.ceil(searchedDevices.length / itemsPerPage);
  const [currentPage, setCurrentPage] = useState(1);

  // Slice the devices for current page
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentDevices = searchedDevices.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  if (searchedDevices.length === 0) {
    return (
      <p className="text-lg text-gray-600 mb-6">
        No devices match your search.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow-md border border-gray-200 mb-6">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Device ID
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Last Updated
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {currentDevices.map(([deviceId, device]) => {
            const dev = device as DeviceData;
            const status = getStatus(dev.time);
            return (
              <tr
                key={deviceId}
                className="hover:bg-gray-50 cursor-pointer transition"
                onClick={() => setSelectedDevice(deviceId)}
              >
                <td className="px-6 py-4 whitespace-nowrap text-black text-lg font-medium">
                  {deviceId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                  {dev.time
                    ? new Date(dev.time).toLocaleString()
                    : "No timestamp"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      status === "Active"
                        ? "bg-green-200 text-green-800"
                        : "bg-red-200 text-red-800"
                    }`}
                  >
                    {status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center p-4 bg-gray-50 border-t">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className={`px-4 py-2 rounded-md text-sm font-semibold ${
            currentPage === 1
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          ← Previous
        </button>

        <span className="text-gray-700 text-lg font-semibold">
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
          className={`px-4 py-2 rounded-md text-sm font-semibold ${
            currentPage === totalPages
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          Next →
        </button>
      </div>
    </div>
  );
})()}

      </main>
    </div>
  );
}
