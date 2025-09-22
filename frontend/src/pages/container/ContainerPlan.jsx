// components/planning/ContainerPlan.jsx
import React from "react";

export default function ContainerPlan() {
  return (
    <div className="side-app">
        <div className="container mt-4">
      <div className="page-header">
        <h4 className="mb-3">Container Planning</h4>
      </div>

      <div className="row">
        <div className="col-md-3"><strong>Planning No</strong></div>
        <div className="col-md-3">P-001</div>
        <div className="col-md-3"><strong>Planning Date</strong></div>
        <div className="col-md-3">2025-07-01</div>
      </div>

      <hr />

      <h5>Container 1</h5>
      <div className="row mb-2">
        <div className="col-md-3"><strong>Container Type</strong></div>
        <div className="col-md-3">40C</div>
        <div className="col-md-3"><strong>Mode of Transport</strong></div>
        <div className="col-md-3">Sea</div>
      </div>

      <div className="row mb-2">
        <div className="col-md-3"><strong>Source Port</strong></div>
        <div className="col-md-3">Chennai</div>
        <div className="col-md-3"><strong>Destination Port</strong></div>
        <div className="col-md-3">Casablanca</div>
      </div>

      <div className="row mb-2">
        <div className="col-md-3"><strong>Planning Status</strong></div>
        <div className="col-md-3">Ready/Approved</div>
        <div className="col-md-3"><strong>Person Incharge</strong></div>
        <div className="col-md-3">User ID</div>
      </div>

      <hr />

      <h5>Sales Contract (Multiple Sales Not Considered)</h5>
      <table className="table table-bordered table-sm">
        <thead className="table-light">
          <tr>
            <th>Contract</th>
            <th>Item</th>
            <th>UOM</th>
            <th>Actual Qty</th>
            <th>Planned</th>
            <th>PO Assigned</th>
            <th>Supplier</th>
            <th>Inspection Date</th>
            <th>Delivery Date</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Proforma Invoice - 1</td>
            <td>Item-1</td>
            <td>Kg</td>
            <td>120</td>
            <td>70</td>
            <td>P2021/001</td>
            <td>ABC</td>
            <td></td>
            <td></td>
          </tr>
          <tr>
            <td>Proforma Invoice - 1</td>
            <td>Item-2</td>
            <td>Kg</td>
            <td>150</td>
            <td>150</td>
            <td>P2021/002</td>
            <td>XYZ</td>
            <td></td>
            <td></td>
          </tr>
        </tbody>
      </table>

      <hr />

      <h5>Task Timeline</h5>
      <table className="table table-bordered table-sm">
        <thead className="table-light">
          <tr>
            <th>Task</th>
            <th>Date</th>
            <th>Assigned To</th>
            <th>Actual Date Completed</th>
            <th>Notification Sent</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Date of Inspection Planned</td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
          <tr>
            <td>Generation of Packing List</td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
          <tr>
            <td>Container Delivery Date</td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
          <tr>
            <td>Custom Invoice</td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </tbody>
      </table>

      <hr />

      <h5>CHA Agent and Freight Charges</h5>
      <div className="row mb-2">
        <div className="col-md-4"><strong>Contract Ref No</strong></div>
        <div className="col-md-8">---</div>
      </div>
      <div className="row mb-2">
        <div className="col-md-4"><strong>Contact Person</strong></div>
        <div className="col-md-8">---</div>
      </div>
      <div className="row mb-2">
        <div className="col-md-4"><strong>Email/Phone</strong></div>
        <div className="col-md-8">---</div>
      </div>
    </div>
    </div>
  );
}
