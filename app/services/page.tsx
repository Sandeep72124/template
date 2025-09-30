export default function Cards(){
    return(
        <>
        <div className="grad grad-3 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
           <h3 className="text-lg font-semibold mb-2 text-red-600">BOD (mg/L)</h3>
           <ResponsiveContainer width="100%" height={220}>
             <LineChart data={data}>
               <CartesianGrid strokeDasharray="3 3" />
               <XAxis dataKey="time" />
               <YAxis />
               <Tooltip />
               <Line type="monotone" dataKey="BOD" stroke="#e11d48" strokeWidth={2} dot={{ r: 3 }} />
             </LineChart>
           </ResponsiveContainer>
         </div>
        </div></>
    )
}