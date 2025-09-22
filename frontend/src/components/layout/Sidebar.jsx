import React, { useState } from "react";
import { NavLink,useLocation } from "react-router-dom";


const Sidebar = () => {
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  const [isLcMastersOpen, setIsLcMastersOpen] = useState(false);

  const location = useLocation();

  const isReportsActive = [
  "/purchase-reports",
  "/sales-reports"
].some((path) => location.pathname.startsWith(path));

const isLcMastersActive = [
  "/billOfExchange",
  "/invoice-requirements",
  "/bill-of-landing",
  "/packing-list",
  "/certificate-origin",
  "/beneficiary-certificate",
  "/other-documents",
  "/instruction-to-pay",
  "/additional-conditions",
  "/insurance-list"
].some((path) => location.pathname.startsWith(path));


  return (
    <aside className="app-sidebar">
      <div className="side-header">
        <a className="header-brand1">
          <img
            className="header-brand-img light-logo"
            src={new URL("../../assets/images/logo.png", import.meta.url).href}
            alt="logo"
          />
          <img
            className="header-brand-img light-logo1"
            src={new URL("../../assets/images/shroff_logo.png", import.meta.url).href}
            alt="logo"
          />
        </a>
      </div>

      <ul className="side-menu">

        {/* --- Main Section --- */}
        <li><h3>Main</h3></li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/sales">
            <i className="side-menu__icon fa fa-shopping-cart"></i>
            <span className="side-menu__label">Sale Confirmation</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/purchase-order">
            <i className="side-menu__icon fa fa-credit-card"></i>
            <span className="side-menu__label">Purchase Order</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/sales-cancellation">
            <i className="side-menu__icon fa fa-ban"></i>
            <span className="side-menu__label">Sale Order Cancellation</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/purchase-cancellation">
            <i className="side-menu__icon fa fa-ban"></i>
            <span className="side-menu__label">Purchase Order Cancellation</span>
          </NavLink>
        </li>

        {/* --- LC Report (Single link as before) --- */}
        <li className="slide">
          <NavLink className="side-menu__item" to="/lc-report">
            <i className="side-menu__icon fa fa-file-text"></i>
            <span className="side-menu__label">LC Report</span>
          </NavLink>
        </li>

        {/* --- Reports as Dropdown --- */}
     <li className={`slide ${isReportsOpen || isReportsActive ? "open" : ""}`}>
  <div
    className={`side-menu__item ${isReportsActive ? "parent-active" : ""}`}
    onClick={() => setIsReportsOpen(!isReportsOpen)}
    style={{ cursor: "pointer" }}
  >
    <i className="side-menu__icon fa fa-file"></i>
    <span className="side-menu__label">Reports</span>
    <i className={`angle fa fa-chevron-${isReportsOpen || isReportsActive ? "down" : "right"} ms-auto`}></i>
  </div>
  <ul className="slide-menu" style={{ display: isReportsOpen || isReportsActive ? "block" : "none" }}>
    <li>
      <NavLink className="side-menu__item" to="/purchase-reports">
        <span className="side-menu__label">Purchase Reports</span>
      </NavLink>
    </li>
    <li>
      <NavLink className="side-menu__item" to="/sales-reports">
        <span className="side-menu__label">Sales Reports</span>
      </NavLink>
    </li>
  </ul>
</li>


 <li className="slide">
          <NavLink className="side-menu__item" to="/container-plan">
            <i className="side-menu__icon fa fa-archive"></i>
            <span className="side-menu__label">Container Planning</span>
          </NavLink>
        </li>


        {/* --- Masters Section --- */}
        <li><h3>Masters</h3></li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/bank">
            <span className="side-menu__label">Banks</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/members">
            <span className="side-menu__label">Members</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/shroff-bank">
            <span className="side-menu__label">Shroff Banks</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/products">
            <span className="side-menu__label">Products</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/companies">
            <span className="side-menu__label">Companies</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/port-discharge">
            <span className="side-menu__label">Port Discharge</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/uom">
            <span className="side-menu__label">Unit of Measure</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/shipment-terms">
            <span className="side-menu__label">Shipment Terms</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/uom-category">
            <span className="side-menu__label">Uom Category</span>
          </NavLink>
        </li>
        <li className="slide">
          <NavLink className="side-menu__item" to="/port-shipment">
            <span className="side-menu__label">Port Shipment</span>
          </NavLink>
        </li>

        {/* --- LC Masters Dropdown --- */}
      <li className={`slide ${isLcMastersOpen || isLcMastersActive ? "open" : ""}`}>
  <a
    href="#!"
    className={`side-menu__item ${isLcMastersActive ? "parent-active" : ""}`}
    onClick={() => setIsLcMastersOpen(!isLcMastersOpen)}
  >
    <span className="side-menu__label">LC Masters</span>
    <i className={`angle fa fa-chevron-${isLcMastersOpen || isLcMastersActive ? "down" : "right"} ms-auto`}></i>
  </a>
  <ul className="slide-menu" style={{ display: isLcMastersOpen || isLcMastersActive ? "block" : "none" }}>
    <li><NavLink className="side-menu__item" to="/billOfExchange"><span className="side-menu__label">Bill Of Exchange</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/invoice-requirements"><span className="side-menu__label">Invoice Requirements</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/bill-of-landing"><span className="side-menu__label">Bill Landing</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/packing-list"><span className="side-menu__label">Packing List</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/certificate-origin"><span className="side-menu__label">Certificate Origin</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/beneficiary-certificate"><span className="side-menu__label">Beneficiary Certificate</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/other-documents"><span className="side-menu__label">Other Documents</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/instruction-to-pay"><span className="side-menu__label">Instruction To Pay</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/additional-conditions"><span className="side-menu__label">Additional Conditions</span></NavLink></li>
    <li><NavLink className="side-menu__item" to="/insurance-list"><span className="side-menu__label">Insurance List</span></NavLink></li>
  </ul>
</li>



      </ul>
    </aside>
  );
};

export default Sidebar;
