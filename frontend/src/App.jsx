import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [page, setPage] = useState("home"); // 'home' | 'employees' | 'more' | 'settings'

  // Login state
  const [email, setEmail] = useState("training@jalaacademy.com");
  const [password, setPassword] = useState("jobprogram");
  const [loginError, setLoginError] = useState("");

  // Employee CRUD state
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    mobile: "",
    dob: "",
    gender: "Male",
    address: "",
    country: "India",
    city: "Hyderabad",
    skills: "",
  });

  // More Menu state
  const [moreTab, setMoreTab] = useState("tabs");
  const [activeSubTab, setActiveSubTab] = useState(1);
  const [autoText, setAutoText] = useState("");
  const [openAccordion, setOpenAccordion] = useState(1);
  const [sliderVal, setSliderVal] = useState(50);
  const [uploadMsg, setUploadMsg] = useState("");
  const [showModal, setShowModal] = useState(false);

  const techSuggestions = ["React", "Python", "FastAPI", "Java", "SQL", "AWS", "Docker", "Node.js"];

  useEffect(() => {
    if (token) fetchEmployees();
  }, [token, search]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setPage("home");
      setLoginError("");
    } catch {
      setLoginError("Invalid email or password");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setPage("home");
  };

  const fetchEmployees = async () => {
    const res = await axios.get(`${API_URL}/employees?search=${search}`);
    setEmployees(res.data);
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    if (editingId) {
      await axios.put(`${API_URL}/employees/${editingId}`, form);
    } else {
      await axios.post(`${API_URL}/employees`, form);
    }
    setForm({
      first_name: "",
      last_name: "",
      email: "",
      mobile: "",
      dob: "",
      gender: "Male",
      address: "",
      country: "India",
      city: "Hyderabad",
      skills: "",
    });
    setEditingId(null);
    fetchEmployees();
  };

  const handleEdit = (emp) => {
    setForm(emp);
    setEditingId(emp.id);
    setPage("employees");
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      await axios.delete(`${API_URL}/employees/${id}`);
      fetchEmployees();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await axios.post(`${API_URL}/upload`, formData);
    setUploadMsg(res.data.message + " (" + res.data.filename + ")");
  };

  // --- LOGIN VIEW ---
  if (!token) {
    return (
      <div style={{ minHeight: "100vh", background: "#ecf0f5", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Segoe UI, sans-serif" }}>
        <div style={{ width: 380, background: "#fff", borderTop: "3px solid #3c8dbc", borderRadius: 4, padding: 28, boxShadow: "0 2px 10px rgba(0,0,0,0.1)", color: "#333" }}>
          <h2 style={{ textAlign: "center", marginBottom: 20, color: "#3c8dbc" }}>Magnus Login</h2>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 14, fontWeight: 600 }}>Email</label><br />
              <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: 9, marginTop: 4, boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 3 }} required />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 14, fontWeight: 600 }}>Password</label><br />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%", padding: 9, marginTop: 4, boxSizing: "border-box", border: "1px solid #ccc", borderRadius: 3 }} required />
            </div>
            {loginError && <p style={{ color: "#dd4b39", fontSize: 14 }}>{loginError}</p>}
            <button type="submit" style={{ width: "100%", padding: 10, background: "#3c8dbc", color: "#fff", border: "none", borderRadius: 3, fontWeight: 600, cursor: "pointer" }}>
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Sidebar button style helper
  const navBtnStyle = (active) => ({
    width: "100%",
    textAlign: "left",
    padding: "12px 16px",
    background: active ? "#1e282c" : "transparent",
    color: active ? "#fff" : "#b8c7ce",
    border: "none",
    borderLeft: active ? "3px solid #3c8dbc" : "3px solid transparent",
    cursor: "pointer",
    fontSize: 14,
  });

  // --- MAIN DASHBOARD LAYOUT ---
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", width: "100vw", fontFamily: "Segoe UI, sans-serif", color: "#333", background: "#ecf0f5", margin: 0 }}>
      {/* TOP BLUE HEADER */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 50, background: "#3c8dbc", color: "#fff" }}>
        <div style={{ width: 220, height: "100%", background: "#367fa9", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: 20 }}>
          Magnus
        </div>
        <button
          onClick={handleLogout}
          style={{ marginRight: 20, background: "transparent", border: "none", color: "#fff", fontSize: 14, cursor: "pointer" }}
        >
          ↪ Logout
        </button>
      </header>

      {/* BODY: SIDEBAR + CONTENT */}
      <div style={{ display: "flex", flex: 1 }}>
        {/* LEFT DARK SIDEBAR */}
        <aside style={{ width: 220, background: "#222d32", color: "#fff", flexShrink: 0 }}>
          <div style={{ padding: "18px 16px", borderBottom: "1px solid #1a2226" }}>
            <div style={{ fontWeight: "bold", fontSize: 15 }}>Guest User</div>
            <div style={{ fontSize: 12, color: "#b8c7ce", marginTop: 2 }}>User</div>
          </div>

          <nav style={{ marginTop: 10 }}>
            <button style={navBtnStyle(page === "home")} onClick={() => setPage("home")}>
              Home
            </button>
            <button style={navBtnStyle(page === "employees")} onClick={() => setPage("employees")}>
              Employee
            </button>
            <button style={navBtnStyle(page === "more")} onClick={() => setPage("more")}>
              More
            </button>
            <button style={navBtnStyle(page === "settings")} onClick={() => setPage("settings")}>
              Settings
            </button>
          </nav>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <main style={{ padding: 28 }}>
            {/* HOME PAGE */}
            {page === "home" && (
              <div style={{ textAlign: "center", padding: "80px 20px" }}>
                <h1 style={{ fontSize: 36, fontWeight: 400, margin: 0, color: "#333" }}>
                  Welcome to JALA Academy
                </h1>
              </div>
            )}

            {/* EMPLOYEE CRUD PAGE */}
            {page === "employees" && (
              <div style={{ background: "#fff", borderTop: "3px solid #3c8dbc", borderRadius: 3, padding: 22, boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}>
                <h3 style={{ marginTop: 0 }}>{editingId ? "Edit Employee" : "Create Employee"}</h3>
                <form onSubmit={handleSaveEmployee} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 25 }}>
                  <input placeholder="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} style={{ padding: 8 }} required />
                  <input placeholder="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} style={{ padding: 8 }} required />
                  <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={{ padding: 8 }} required />
                  <input placeholder="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} style={{ padding: 8 }} required />
                  <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} style={{ padding: 8 }} />
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} style={{ padding: 8 }}>
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                  <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={{ padding: 8 }} />
                  <input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} style={{ padding: 8 }} />
                  <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} style={{ padding: 8 }} />
                  <input placeholder="Skills (e.g. Python, React)" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} style={{ gridColumn: "span 2", padding: 8 }} />
                  <button type="submit" style={{ background: "#3c8dbc", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontWeight: 600 }}>
                    {editingId ? "Update" : "Save"}
                  </button>
                </form>

                <h3>Search & Employee List</h3>
                <input
                  placeholder="Search by First Name or Mobile..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: 300, padding: 7, marginBottom: 12 }}
                />

                <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse", borderColor: "#ddd" }}>
                  <thead style={{ background: "#f4f6f9" }}>
                    <tr>
                      <th>Name</th><th>Email</th><th>Mobile</th><th>Gender</th><th>City</th><th>Skills</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => (
                      <tr key={emp.id}>
                        <td>{emp.first_name} {emp.last_name}</td>
                        <td>{emp.email}</td>
                        <td>{emp.mobile}</td>
                        <td>{emp.gender}</td>
                        <td>{emp.city}</td>
                        <td>{emp.skills}</td>
                        <td>
                          <button onClick={() => handleEdit(emp)} style={{ background: "#00a65a", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 3, cursor: "pointer" }}>Edit</button>{" "}
                          <button onClick={() => handleDelete(emp.id)} style={{ background: "#dd4b39", color: "#fff", border: "none", padding: "4px 8px", borderRadius: 3, cursor: "pointer" }}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {employees.length === 0 && (
                      <tr><td colSpan="7" align="center">No employees found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* MORE MENU PAGE */}
            {page === "more" && (
              <div style={{ background: "#fff", borderTop: "3px solid #3c8dbc", borderRadius: 3, padding: 22, boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                  {["tabs", "menu", "autocomplete", "collapsible", "images", "slider", "tooltips", "popups", "links", "iframe"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setMoreTab(item)}
                      style={{
                        padding: "6px 12px",
                        border: "1px solid #ccc",
                        background: moreTab === item ? "#3c8dbc" : "#f4f6f9",
                        color: moreTab === item ? "#fff" : "#333",
                        borderRadius: 3,
                        cursor: "pointer",
                        fontWeight: moreTab === item ? "bold" : "normal",
                      }}
                    >
                      {item.toUpperCase()}
                    </button>
                  ))}
                </div>

                <div style={{ border: "1px solid #ddd", padding: 20, borderRadius: 4 }}>
                  {moreTab === "tabs" && (
                    <div>
                      <h4>Multiple Tabs</h4>
                      <button onClick={() => setActiveSubTab(1)}>Plan to Succeed</button>{" "}
                      <button onClick={() => setActiveSubTab(2)}>UnLearning</button>{" "}
                      <button onClick={() => setActiveSubTab(3)}>Ways of Learning</button>
                      <p style={{ marginTop: 12 }}>
                        {activeSubTab === 1 && "Tab 1 Content: Consistent practice and solid fundamentals lead to success."}
                        {activeSubTab === 2 && "Tab 2 Content: Unlearning old habits makes room for modern engineering practices."}
                        {activeSubTab === 3 && "Tab 3 Content: Build real projects, read docs, and review your own code."}
                      </p>
                    </div>
                  )}

                  {moreTab === "menu" && (
                    <div>
                      <h4>Nested Menu Example</h4>
                      <ul>
                        <li>Testing
                          <ul>
                            <li>Selenium</li>
                            <li>Manual Testing</li>
                          </ul>
                        </li>
                        <li>Development
                          <ul>
                            <li>Python / FastAPI</li>
                            <li>React.js</li>
                          </ul>
                        </li>
                      </ul>
                    </div>
                  )}

                  {moreTab === "autocomplete" && (
                    <div>
                      <h4>Autocomplete</h4>
                      <input placeholder="Type a skill (e.g. React)..." value={autoText} onChange={(e) => setAutoText(e.target.value)} style={{ padding: 7 }} />
                      <ul>
                        {techSuggestions
                          .filter((t) => t.toLowerCase().includes(autoText.toLowerCase()))
                          .map((t) => (
                            <li key={t} onClick={() => setAutoText(t)} style={{ cursor: "pointer" }}>{t}</li>
                          ))}
                      </ul>
                    </div>
                  )}

                  {moreTab === "collapsible" && (
                    <div>
                      <h4>Collapsible Content (Accordion)</h4>
                      {[1, 2, 3].map((n) => (
                        <div key={n} style={{ marginBottom: 8 }}>
                          <button onClick={() => setOpenAccordion(openAccordion === n ? null : n)}>
                            Section {n}
                          </button>
                          {openAccordion === n && <p>This is the expanded content for section {n}.</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {moreTab === "images" && (
                    <div>
                      <h4>Upload Image</h4>
                      <input type="file" onChange={handleFileUpload} />
                      {uploadMsg && <p style={{ color: "green" }}>{uploadMsg}</p>}
                    </div>
                  )}

                  {moreTab === "slider" && (
                    <div>
                      <h4>Slider</h4>
                      <input type="range" min="0" max="100" value={sliderVal} onChange={(e) => setSliderVal(e.target.value)} />
                      <p>Current Slider Value: <strong>{sliderVal}</strong></p>
                    </div>
                  )}

                  {moreTab === "tooltips" && (
                    <div>
                      <h4>Tooltips</h4>
                      <button title="This is a tooltip message!">Hover over me</button>
                    </div>
                  )}

                  {moreTab === "popups" && (
                    <div>
                      <h4>Popups & Alerts</h4>
                      <button onClick={() => alert("Hello! This is a browser alert.")}>Alert Box</button>{" "}
                      <button onClick={() => window.confirm("Do you confirm this action?")}>Confirm Box</button>{" "}
                      <button onClick={() => setShowModal(true)}>Open In-Page Modal</button>
                      {showModal && (
                        <div style={{ marginTop: 15, padding: 15, border: "2px solid #3c8dbc", background: "#f9f9f9" }}>
                          <p>This is a custom modal popup window.</p>
                          <button onClick={() => setShowModal(false)}>Close</button>
                        </div>
                      )}
                    </div>
                  )}

                  {moreTab === "links" && (
                    <div>
                      <h4>Links</h4>
                      <ul>
                        <li><a href="https://fastapi.tiangolo.com" target="_blank" rel="noreferrer">Working Link (FastAPI Docs)</a></li>
                        <li><a href="https://react.dev" target="_blank" rel="noreferrer">Working Link (React Docs)</a></li>
                        <li><a href="https://httpstat.us/404" target="_blank" rel="noreferrer">Broken Link (404 Test)</a></li>
                      </ul>
                    </div>
                  )}

                  {moreTab === "iframe" && (
                    <div>
                      <h4>iFrame</h4>
                      <iframe title="Example Frame" src="https://example.com" width="100%" height="250" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SETTINGS PLACEHOLDER */}
            {page === "settings" && (
              <div style={{ background: "#fff", borderTop: "3px solid #3c8dbc", borderRadius: 3, padding: 22, boxShadow: "0 1px 2px rgba(0,0,0,0.08)" }}>
                <h3 style={{ marginTop: 0 }}>Settings</h3>
                <p>Account and application settings will appear here.</p>
              </div>
            )}
          </main>

          {/* FOOTER */}
          <footer style={{ background: "#fff", borderTop: "1px solid #d2d6de", padding: "14px 20px", fontSize: 13, color: "#444" }}>
            <strong>Copyright © 2026 <a href="http://jalatechnologies.com" target="_blank" rel="noreferrer" style={{ color: "#3c8dbc", textDecoration: "none" }}>JALA Technologies</a>.</strong> All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
}
