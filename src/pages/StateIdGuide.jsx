import React, { useState } from "react";

const stateData = [
  { name: "Abia", id: "1", zone: "South East" },
  { name: "Adamawa", id: "2", zone: "North East" },
  { name: "Akwa Ibom", id: "3", zone: "South South" },
  { name: "Anambra", id: "4", zone: "South East" },
  { name: "Bauchi", id: "5", zone: "North East" },
  { name: "Bayelsa", id: "6", zone: "South South" },
  { name: "Benue", id: "7", zone: "North Central" },
  { name: "Borno", id: "8", zone: "North East" },
  { name: "Cross River", id: "9", zone: "South South" },
  { name: "Delta", id: "10", zone: "South South" },
  { name: "Ebonyi", id: "11", zone: "South East" },
  { name: "Edo", id: "12", zone: "South South" },
  { name: "Ekiti", id: "13", zone: "South West" },
  { name: "Enugu", id: "14", zone: "South East" },
  { name: "Gombe", id: "15", zone: "North East" },
  { name: "Imo", id: "16", zone: "South East" },
  { name: "Jigawa", id: "17", zone: "North West" },
  { name: "Kaduna", id: "18", zone: "North West" },
  { name: "Kano", id: "19", zone: "North West" },
  { name: "Katsina", id: "20", zone: "North West" },
  { name: "Kebbi", id: "21", zone: "North West" },
  { name: "Kogi", id: "22", zone: "North Central" },
  { name: "Kwara", id: "23", zone: "North Central" },
  { name: "Lagos", id: "24", zone: "South West" },
  { name: "Nasarawa", id: "25", zone: "North Central" },
  { name: "Niger", id: "26", zone: "North Central" },
  { name: "Ogun", id: "27", zone: "South West" },
  { name: "Ondo", id: "28", zone: "South West" },
  { name: "Osun", id: "29", zone: "South West" },
  { name: "Oyo", id: "30", zone: "South West" },
  { name: "Plateau", id: "31", zone: "North Central" },
  { name: "Rivers", id: "32", zone: "South South" },
  { name: "Sokoto", id: "33", zone: "North West" },
  { name: "Taraba", id: "34", zone: "North East" },
  { name: "Yobe", id: "35", zone: "North East" },
  { name: "Zamfara", id: "36", zone: "North West" },
  { name: "FCT (Abuja)", id: "37", zone: "North Central" }
];

export default function StateIdGuide() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedZone, setSelectedZone] = useState("All");

  const zones = ["All", "North Central", "North East", "North West", "South East", "South South", "South West"];

  const filteredStates = stateData.filter((state) => {
    const matchesSearch = state.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          state.id.toString().includes(searchTerm);
    const matchesZone = selectedZone === "All" || state.zone === selectedZone;
    return matchesSearch && matchesZone;
  });

  return (
    <div style={{ padding: "40px 20px", maxWidth: "1200px", margin: "0 auto", fontFamily: "sans-serif" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1 style={{ color: "#008751", marginBottom: "10px" }}>Voter State ID Directory</h1>
        <p style={{ color: "#4a5568", fontSize: "16px" }}>
          Find your state below to look up the correct <strong>Voting State ID</strong> required during voter registration.
        </p>
      </div>

      {/* Filters Form */}
      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginBottom: "30px" }}>
        <input
          type="text"
          placeholder="Search state or ID (e.g., Lagos, 24)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: "1",
            padding: "12px 16px",
            fontSize: "16px",
            borderRadius: "8px",
            border: "1px solid #cbd5e0",
            outline: "none"
          }}
        />
        {/* THE FIX IS HERE: The select tag is now properly opened and closed! */}
        <select
          value={selectedZone}
          onChange={(e) => setSelectedZone(e.target.value)}
          style={{
            padding: "12px 16px",
            fontSize: "16px",
            borderRadius: "8px",
            border: "1px solid #cbd5e0",
            backgroundColor: "#fff",
            cursor: "pointer"
          }}
        >
          {zones.map((zone) => (
            <option key={zone} value={zone}>{zone}</option>
          ))}
        </select>
      </div>

      {/* Grid Display */}
      {filteredStates.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px" }}>
          {filteredStates.map((state) => (
            <div
              key={state.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "20px",
                backgroundColor: "#fff",
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                textAlign: "center"
              }}
            >
              <span style={{ fontSize: "12px", color: "#718096", textTransform: "uppercase", fontWeight: "bold" }}>
                {state.zone}
              </span>
              <h3 style={{ margin: "10px 0 5px 0", color: "#2d3748", fontSize: "20px" }}>{state.name}</h3>
              <div
                style={{
                  display: "inline-block",
                  marginTop: "10px",
                  padding: "6px 16px",
                  backgroundColor: "#e6ffe6",
                  color: "#008751",
                  border: "1px solid #008751",
                  borderRadius: "20px",
                  fontWeight: "bold",
                  fontSize: "16px",
                  letterSpacing: "0.5px"
                }}
              >
                ID: {state.id}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "40px", color: "#718096" }}>
          No states found matching your filters.
        </div>
      )}
    </div>
  );
}