import React, { useState } from "react";
import { Network } from "vis-network/standalone";
import "vis-network/styles/vis-network.css";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [network, setNetwork] = useState(null);

  const parseRelationships = (text) => {
    const lines = text.trim().split("\n");
    const nodes = new Set();
    const edges = [];

    lines.forEach((line) => {
      const [from, , to] = line.split(" ");
      if (from && to) {
        nodes.add(from);
        nodes.add(to);
        edges.push({ from, to });
      }
    });

    return {
      nodes: Array.from(nodes).map((id) => ({ id, label: id })),
      edges,
    };
  };

  const generateGraph = () => {
    const container = document.getElementById("graph");
    const data = parseRelationships(inputText);
    const options = { nodes: { shape: "dot", size: 20 }, edges: { arrows: "to" } };
    const net = new Network(container, data, options);
    setNetwork(net);
  };

  return (
    <div className="p-4 font-sans min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <h1 className="text-3xl font-bold mb-4">🔷 InsightGraph: Relationship Visualizer</h1>
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Type relationships like: Alice knows Bob"
        className="w-full h-40 p-2 border rounded shadow-sm mb-4"
      ></textarea>
      <button
        onClick={generateGraph}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
      >
        Generate Graph
      </button>
      <div id="graph" className="mt-6 bg-white border rounded shadow h-[500px]"></div>
    </div>
  );
}