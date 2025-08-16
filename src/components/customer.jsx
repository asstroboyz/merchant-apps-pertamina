import React, { useState } from "react";

export default function CustomerList({ customers }) {
  const [selected, setSelected] = useState([]);

  const toggleCheckbox = (nik) => {
    setSelected((prev) =>
      prev.includes(nik) ? prev.filter((n) => n !== nik) : [...prev, nik]
    );
  };

  const handleRun = async () => {
    if (selected.length === 0) {
      alert("⚠️ Pilih minimal 1 pelanggan dulu");
      return;
    }
    const res = await fetch("http://localhost:4000/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ niks: selected }),
    });
    const text = await res.text();
    alert(text);
  };
  return (
    <div className="w-full max-w-4xl mx-auto bg-white shadow-lg rounded-lg p-6">
      <div className="flex justify-center mb-4">
        <button
          className="btn btn-primary"
          onClick={handleRun}
          disabled={selected.length === 0}
        >
          Jalankan untuk {selected.length} pelanggan
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="table w-full text-sm md:text-base">
          <thead className="bg-base-300 text-center">
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>NIK</th>
              <th>Aksi</th> {/* 🔥 checkbox pindah ke kanan */}
            </tr>
          </thead>
          <tbody>
            {customers.map((c, i) => (
              <tr key={c.nik} className="hover">
                <td className="text-center">{i + 1}</td>
                <td>{c.nama}</td>
                <td className="whitespace-nowrap">{c.nik}</td>
                <td className="text-center">
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={selected.includes(c.nik)}
                    onChange={() => toggleCheckbox(c.nik)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );


  // return (
  //   <div>
  //     <div className="mb-4">
  //       <button
  //         className="btn btn-primary"
  //         onClick={handleRun}
  //         disabled={selected.length === 0}
  //       >
  //         Jalankan untuk {selected.length} pelanggan
  //       </button>
  //     </div>
  //     <div className="overflow-x-auto">
  //       <table className="table w-full bg-white shadow-lg rounded-lg">
  //         <thead>
  //           <tr className="bg-base-300">

  //             <th>No</th>
  //             <th>Nama</th>
  //             <th>NIK</th>
  //             <th></th>
  //           </tr>
  //         </thead>
  //         <tbody>
  //           {customers.map((c, i) => (
  //             <tr key={c.nik}>

  //               <td>{i + 1}</td>
  //               <td>{c.nama}</td>
  //               <td>{c.nik}</td>
  //               <td>
  //                 <input
  //                   type="checkbox"
  //                   className="checkbox"
  //                   checked={selected.includes(c.nik)}
  //                   onChange={() => toggleCheckbox(c.nik)}
  //                 />
  //               </td>
  //             </tr>
  //           ))}
  //         </tbody>
  //       </table>
  //     </div>
  //   </div>
  // );
}
