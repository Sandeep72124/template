"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { MoreVertical } from "lucide-react";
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
interface ParameterOption{
  value:string;
  label:string;
  color:string;
}

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
 
useEffect(() => {
  fetch("http://localhost:4000/devices")
    .then((res) => res.json())
    .then((apiData) => {
      console.log("API Response:", apiData);
      setData(Array.isArray(apiData) ? apiData : apiData?.data ?? []);
    })
    .catch((err) => console.error("Error fetching device data:", err));
}, []);

const parameters: ParameterOption[] = [
  { value: "BOD", label: "BOD", color: "#d3103a" },
  { value: "COD", label: "COD", color: "#1450d3" },
  { value: "TSS", label: "TSS", color: "#088837" },
  { value: "pH", label: "pH", color: "#eb980a" },
  { value: "Temp", label: "Temperature", color: "#852bda" },
];


 const [selectedParams, setSelectedParams] = useState([parameters[0]]);
  const [menuOpen, setMenuOpen] = useState(false);
  const Select = dynamic(() => import("react-select"), { ssr: false });
  
  const handleDownloadCSV = () => {
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row) => Object.values(row).join(","));
    const csv = [headers, ...rows].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "graph-data.csv";  
    a.click();
    window.URL.revokeObjectURL(url);
  };


  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Graph Data Report", 20, 20);

    let y = 40;
    data.forEach((row) => {
      doc.text(
        `${row.time} → BOD: ${row.BOD}, COD: ${row.COD}, TSS: ${row.TSS}, pH: ${row.pH}, Temp: ${row.Temp}`,
        20,
        y
      );
      y += 10;
    });

    doc.save("graph-data.pdf");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">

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
          <Link href="/overview" className="text-2xl p-2 block hover:text-blue-400">
            Overview
          </Link>
          <Link href="/devices" className="text-2xl p-2 block hover:text-blue-400">
            Devices
          </Link>
          <Link href="/report" className="text-2xl p-2 block hover:text-blue-400">
            Report
          </Link>
          <Link href="/alert" className="text-2xl p-2 block hover:text-blue-400">
            Alert
          </Link>
          <Link href="/scheduling" className="text-2xl p-2 block hover:text-blue-400">
            Scheduling
          </Link>
          <Link href="/recharge" className="text-2xl p-2 block hover:text-blue-400">
            Recharge
          </Link>
        </nav>
      </aside>

   
      <main className="flex-1 relative p-6">

        <header className="p-4 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg mb-6">
          <h2 className="text-3xl font-bold text-black">Dashboard</h2>
        </header>
<p className="text-2xl mb-4 text-black">
  Device Name: <span className="font-semibold">FT_5100042</span> | 
  Last Data Received: {Array.isArray(data) && data.length > 0 ? data[data.length - 1].time : "N/A"}
</p>



  
        <div className="mb-6 w-80">
         <Select
  isMulti
  options={parameters}
  value={selectedParams}
  onChange={(selected) => setSelectedParams(selected as ParameterOption[])}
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

      
        <div className="bg-white shadow rounded-lg p-6  relative">
       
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
                    className=" w-full text-left text-black px-4 py-2 hover:bg-blue-300"
                  >
                    Download as CSV
                  </button>
                   <button
                    onClick={handleDownloadPDF}
                    className=" w-full text-left text-black px-4 py-2 hover:bg-blue-300"
                  >
                    Download as PDF
                  </button>
           
                </div>
              )}
            </div>
          </div>

      
            <ResponsiveContainer width="100%" height={400}>

                 <LineChart data={data}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="time" />
  <YAxis />
  <Tooltip />
  {selectedParams.map((param) => (
    <Line
      key={param.value}
      type="natural"   
      dataKey={param.value}
      stroke={param.color}
      strokeWidth={3}
      dot={{ r:2 }}
      activeDot={{ r: 6 }}
    />
  ))}
</LineChart>

</ResponsiveContainer>


        </div>
      </main>
    </div>
  );
}
