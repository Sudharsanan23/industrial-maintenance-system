import React, { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Boxes, CalendarDays, CheckCircle2, ChevronDown, ClipboardList, Clock3, Factory, LayoutDashboard, Plus, Search, Settings, ShieldCheck, Trash2, Wrench, X } from "lucide-react";
import { api } from "./api";

const initialEquipment = { assetCode: "", name: "", category: "Electrical", location: "", manufacturer: "", installationDate: "", status: "Operational", notes: "" };
const initialOrder = { title: "", equipment: "", type: "Preventive", priority: "Medium", status: "Pending", assignedTo: "", dueDate: "", description: "" };
const moneyDate = (date) => date ? new Date(date).toLocaleDateString() : "—";

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="modal" onMouseDown={e => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>{children}</section></div>;
}
function Badge({ children, tone = "neutral" }) { return <span className={`badge ${tone}`}>{children}</span>; }

export default function App() {
  const [page, setPage] = useState("Overview");
  const [equipment, setEquipment] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dashboard, setDashboard] = useState({ equipmentCount: 0, openBreakdowns: 0, openWorkOrders: 0, recentWorkOrders: [] });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);
  const [equipmentForm, setEquipmentForm] = useState(initialEquipment);
  const [orderForm, setOrderForm] = useState(initialOrder);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [apiOnline, setApiOnline] = useState(false);

  async function loadAll() {
    try {
      const [d, e, w] = await Promise.all([api.dashboard(), api.equipment(), api.workOrders()]);
      setDashboard(d.data); setEquipment(e.data); setOrders(w.data); setApiOnline(true); setError("");
    } catch (err) { setApiOnline(false); setError(err.message); }
  }
  useEffect(() => { loadAll(); }, []);

  const visibleEquipment = useMemo(() => equipment.filter(item => [item.name, item.assetCode, item.category, item.location].join(" ").toLowerCase().includes(search.toLowerCase())), [equipment, search]);
  const visibleOrders = useMemo(() => orders.filter(item => {
    const matchesSearch = [item.title, item.type, item.priority, item.assignedTo, item.equipment?.name, item.equipment?.assetCode].join(" ").toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (statusFilter === "All" || item.status === statusFilter);
  }), [orders, search, statusFilter]);

  function openEquipment(item = null) {
    setEditing(item); setEquipmentForm(item ? { ...initialEquipment, ...item, installationDate: item.installationDate ? item.installationDate.slice(0,10) : "" } : initialEquipment); setModal("equipment");
  }
  function openOrder(item = null) {
    setEditing(item); setOrderForm(item ? { ...initialOrder, ...item, equipment: item.equipment?._id || item.equipment, dueDate: item.dueDate ? item.dueDate.slice(0,10) : "" } : initialOrder); setModal("order");
  }
  async function saveEquipment(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (editing) await api.updateEquipment(editing._id, equipmentForm);
      else await api.createEquipment(equipmentForm);
      setModal(""); setNotice(editing ? "Equipment updated." : "Equipment added."); await loadAll();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function saveOrder(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (editing) await api.updateWorkOrder(editing._id, orderForm);
      else await api.createWorkOrder(orderForm);
      setModal(""); setNotice(editing ? "Work order updated." : "Work order created."); await loadAll();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function removeEquipment(item) {
    if (!window.confirm(`Delete ${item.name} and its associated work orders?`)) return;
    try { await api.deleteEquipment(item._id); setNotice("Equipment deleted."); await loadAll(); } catch (err) { setError(err.message); }
  }
  async function removeOrder(item) {
    if (!window.confirm(`Delete work order "${item.title}"?`)) return;
    try { await api.deleteWorkOrder(item._id); setNotice("Work order deleted."); await loadAll(); } catch (err) { setError(err.message); }
  }
  async function changeOrderStatus(item, status) {
    try { await api.updateWorkOrder(item._id, { status }); await loadAll(); } catch (err) { setError(err.message); }
  }

  const nav = [{ label: "Overview", icon: LayoutDashboard }, { label: "Equipment", icon: Boxes }, { label: "Work Orders", icon: ClipboardList }];
  const statCards = [
    { label: "Total equipment", value: dashboard.equipmentCount, sub: "Registered assets", icon: Boxes, color: "blue" },
    { label: "Open breakdowns", value: dashboard.openBreakdowns, sub: "Require attention", icon: AlertTriangle, color: "red" },
    { label: "Open work orders", value: dashboard.openWorkOrders, sub: "Pending or in progress", icon: ClipboardList, color: "amber" },
    { label: "Operational uptime", value: "—", sub: "Add operating data to calculate", icon: Activity, color: "green" }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Factory size={21}/></div><div><strong>maintena<span>.</span></strong><small>INDUSTRIAL OPERATIONS</small></div></div>
      <div className="workspace"><div className="workspace-icon">AC</div><div><b>Acme Manufacturing</b><small>Plant operations</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(({label, icon: Icon}) => <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => {setPage(label);setSearch("");}}><Icon size={18}/><span>{label}</span>{label === "Work Orders" && dashboard.openWorkOrders > 0 && <em>{dashboard.openWorkOrders}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={18}/></div><b>Maintenance tip</b><p>Schedule preventive maintenance to reduce unexpected downtime.</p></div><button className="nav-item muted"><Settings size={18}/>Settings</button><div className="profile"><div className="avatar">SM</div><div><b>Site Manager</b><small>Plant administrator</small></div><ChevronDown size={15}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">Operations <span>/</span> <b>{page}</b></div><div className="top-actions"><div className={`connection ${apiOnline ? "online" : "offline"}`}><i/>{apiOnline ? "System connected" : "API disconnected"}</div><button className="icon-btn notification"><Bell size={18}/><i/></button><div className="top-avatar">SM</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">PLANT MANAGEMENT / 2026</div><h1>{page === "Overview" ? "Operations overview" : page}</h1><p>{page === "Overview" ? "Monitor equipment health and maintenance activity across your facility." : page === "Equipment" ? "Manage your registered industrial assets and their current condition." : "Plan, assign and track maintenance work across your facility."}</p></div><div className="heading-actions"><button className="btn secondary" onClick={loadAll}><Activity size={16}/>Refresh</button>{page !== "Overview" && <button className="btn primary" onClick={() => page === "Equipment" ? openEquipment() : openOrder()}><Plus size={17}/> {page === "Equipment" ? "Add equipment" : "Create work order"}</button>}</div></div>
        {error && <div className="alert error"><AlertTriangle size={17}/><span>{error}. Check backend/.env and ensure MongoDB Server is running.</span></div>}
        {notice && <div className="alert success"><CheckCircle2 size={17}/><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}
        {page === "Overview" && <>
          <div className="stats-grid">{statCards.map(({label,value,sub,icon:Icon,color}) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><div className={`stat-icon ${color}`}><Icon size={19}/></div></div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div>)}</div>
          <div className="overview-grid">
            <section className="panel priority-panel"><div className="panel-heading"><div><h2>Maintenance attention</h2><p>Items that may need your attention</p></div><Badge tone="warning">Live status</Badge></div>
              <div className="attention-item"><div className="attention-icon red"><AlertTriangle size={18}/></div><div className="attention-copy"><b>Open breakdown reports</b><small>Equipment failure requiring repair</small></div><strong>{dashboard.openBreakdowns}</strong></div>
              <div className="attention-item"><div className="attention-icon amber"><Clock3 size={18}/></div><div className="attention-copy"><b>Work orders in progress</b><small>Currently being handled by the team</small></div><strong>{orders.filter(o=>o.status==="In Progress").length}</strong></div>
              <div className="attention-item"><div className="attention-icon blue"><CalendarDays size={18}/></div><div className="attention-copy"><b>Pending work orders</b><small>Awaiting assignment or action</small></div><strong>{orders.filter(o=>o.status==="Pending").length}</strong></div>
            </section>
            <section className="panel quick-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Common maintenance tasks</p></div></div>
              <button className="quick-action" onClick={() => openEquipment()}><div className="quick-icon blue"><Boxes size={18}/></div><span><b>Register equipment</b><small>Add a new asset to the plant</small></span><Plus size={17}/></button>
              <button className="quick-action" onClick={() => openOrder()}><div className="quick-icon amber"><Wrench size={18}/></div><span><b>Create work order</b><small>Schedule a maintenance task</small></span><Plus size={17}/></button>
            </section>
          </div>
          <section className="panel table-panel"><div className="panel-heading"><div><h2>Recent work orders</h2><p>Latest maintenance activity</p></div><button className="text-button" onClick={() => setPage("Work Orders")}>View all <ArrowUpRight size={15}/></button></div><OrderTable orders={orders.slice(0,5)} onEdit={openOrder} onDelete={removeOrder} onStatus={changeOrderStatus}/></section>
        </>}
        {page === "Equipment" && <section className="panel table-panel"><div className="list-toolbar"><div><h2>Equipment register</h2><p>{equipment.length} assets registered</p></div><div className="search-box"><Search size={16}/><input placeholder="Search equipment..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div><EquipmentTable equipment={visibleEquipment} onEdit={openEquipment} onDelete={removeEquipment}/></section>}
        {page === "Work Orders" && <section className="panel table-panel"><div className="list-toolbar"><div><h2>Maintenance work orders</h2><p>{orders.length} total records</p></div><div className="toolbar-controls"><div className="search-box"><Search size={16}/><input placeholder="Search work orders..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Completed</option></select></div></div><OrderTable orders={visibleOrders} onEdit={openOrder} onDelete={removeOrder} onStatus={changeOrderStatus}/></section>}
        <footer>MAINTENA <span>•</span> INDUSTRIAL MAINTENANCE MANAGEMENT <span className="footer-right">Built for reliable operations</span></footer>
      </div>
    </main>
    {modal === "equipment" && <Modal title={editing ? "Edit equipment" : "Register equipment"} onClose={() => setModal("")}><form onSubmit={saveEquipment} className="form-grid">
      <Field label="Asset code *"><input required value={equipmentForm.assetCode} onChange={e=>setEquipmentForm({...equipmentForm,assetCode:e.target.value})} placeholder="e.g. PUMP-001"/></Field>
      <Field label="Equipment name *"><input required value={equipmentForm.name} onChange={e=>setEquipmentForm({...equipmentForm,name:e.target.value})} placeholder="e.g. Cooling water pump"/></Field>
      <Field label="Category *"><select value={equipmentForm.category} onChange={e=>setEquipmentForm({...equipmentForm,category:e.target.value})}>{["Electrical","Mechanical","HVAC","Production","Safety","Other"].map(x=><option>{x}</option>)}</select></Field>
      <Field label="Location *"><input required value={equipmentForm.location} onChange={e=>setEquipmentForm({...equipmentForm,location:e.target.value})} placeholder="e.g. Utility room"/></Field>
      <Field label="Manufacturer"><input value={equipmentForm.manufacturer} onChange={e=>setEquipmentForm({...equipmentForm,manufacturer:e.target.value})} placeholder="Manufacturer"/></Field>
      <Field label="Installation date"><input type="date" value={equipmentForm.installationDate} onChange={e=>setEquipmentForm({...equipmentForm,installationDate:e.target.value})}/></Field>
      <Field label="Condition"><select value={equipmentForm.status} onChange={e=>setEquipmentForm({...equipmentForm,status:e.target.value})}>{["Operational","Under Maintenance","Out of Service"].map(x=><option>{x}</option>)}</select></Field>
      <Field label="Notes" wide><textarea value={equipmentForm.notes} onChange={e=>setEquipmentForm({...equipmentForm,notes:e.target.value})} placeholder="Additional details..."/></Field>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setModal("")}>Cancel</button><button disabled={busy} className="btn primary">{busy ? "Saving..." : editing ? "Save changes" : "Add equipment"}</button></div>
    </form></Modal>}
    {modal === "order" && <Modal title={editing ? "Edit work order" : "Create work order"} onClose={() => setModal("")}><form onSubmit={saveOrder} className="form-grid">
      <Field label="Work order title *" wide><input required value={orderForm.title} onChange={e=>setOrderForm({...orderForm,title:e.target.value})} placeholder="e.g. Inspect pump motor bearings"/></Field>
      <Field label="Equipment *" wide><select required value={orderForm.equipment} onChange={e=>setOrderForm({...orderForm,equipment:e.target.value})}><option value="">Select equipment</option>{equipment.map(x=><option key={x._id} value={x._id}>{x.assetCode} — {x.name}</option>)}</select></Field>
      <Field label="Work type"><select value={orderForm.type} onChange={e=>setOrderForm({...orderForm,type:e.target.value})}>{["Preventive","Breakdown","Inspection"].map(x=><option>{x}</option>)}</select></Field>
      <Field label="Priority"><select value={orderForm.priority} onChange={e=>setOrderForm({...orderForm,priority:e.target.value})}>{["Low","Medium","High","Critical"].map(x=><option>{x}</option>)}</select></Field>
      <Field label="Status"><select value={orderForm.status} onChange={e=>setOrderForm({...orderForm,status:e.target.value})}>{["Pending","In Progress","Completed"].map(x=><option>{x}</option>)}</select></Field>
      <Field label="Due date"><input type="date" value={orderForm.dueDate} onChange={e=>setOrderForm({...orderForm,dueDate:e.target.value})}/></Field>
      <Field label="Assigned to"><input value={orderForm.assignedTo} onChange={e=>setOrderForm({...orderForm,assignedTo:e.target.value})} placeholder="Technician name"/></Field>
      <Field label="Description" wide><textarea value={orderForm.description} onChange={e=>setOrderForm({...orderForm,description:e.target.value})} placeholder="Describe the maintenance task..."/></Field>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={()=>setModal("")}>Cancel</button><button disabled={busy || !equipment.length} className="btn primary">{busy ? "Saving..." : editing ? "Save changes" : "Create work order"}</button></div>
      {!equipment.length && <p className="form-hint">Register equipment before creating a work order.</p>}
    </form></Modal>}
  </div>;
}

function Field({label,wide,children}) { return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>; }
function EquipmentTable({equipment,onEdit,onDelete}) {
  if (!equipment.length) return <Empty title="No equipment found" text="Add your first asset to start managing plant equipment." />;
  return <div className="table-wrap"><table><thead><tr><th>ASSET</th><th>CATEGORY</th><th>LOCATION</th><th>CONDITION</th><th>ADDED</th><th></th></tr></thead><tbody>{equipment.map(item=><tr key={item._id}><td><div className="asset-cell"><div className="asset-icon"><Factory size={17}/></div><span><b>{item.name}</b><small>{item.assetCode}</small></span></div></td><td>{item.category}</td><td>{item.location}</td><td><Badge tone={item.status==="Operational"?"success":item.status==="Out of Service"?"danger":"warning"}>{item.status}</Badge></td><td>{moneyDate(item.createdAt)}</td><td><div className="row-actions"><button className="icon-btn" title="Edit" onClick={()=>onEdit(item)}><Settings size={16}/></button><button className="icon-btn danger-icon" title="Delete" onClick={()=>onDelete(item)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>;
}
function OrderTable({orders,onEdit,onDelete,onStatus}) {
  if (!orders.length) return <Empty title="No work orders yet" text="Create a work order to plan and track maintenance activities." />;
  return <div className="table-wrap"><table><thead><tr><th>WORK ORDER</th><th>EQUIPMENT</th><th>TYPE</th><th>PRIORITY</th><th>STATUS</th><th>DUE DATE</th><th></th></tr></thead><tbody>{orders.map(item=><tr key={item._id}><td><div className="order-cell"><b>{item.title}</b><small>{item.assignedTo || "Unassigned"}</small></div></td><td>{item.equipment?.name || "—"}</td><td>{item.type}</td><td><Badge tone={item.priority==="Critical"||item.priority==="High"?"danger":item.priority==="Medium"?"warning":"neutral"}>{item.priority}</Badge></td><td><select className="status-select" value={item.status} onChange={e=>onStatus(item,e.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></td><td>{moneyDate(item.dueDate)}</td><td><div className="row-actions"><button className="icon-btn" title="Edit" onClick={()=>onEdit(item)}><Settings size={16}/></button><button className="icon-btn danger-icon" title="Delete" onClick={()=>onDelete(item)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>;
}
function Empty({title,text}) { return <div className="empty"><div><ClipboardList size={25}/></div><b>{title}</b><p>{text}</p></div>; }
