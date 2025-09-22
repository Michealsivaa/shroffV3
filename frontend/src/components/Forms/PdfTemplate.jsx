import React from "react";
import {
  Page,
  Text,
  View,
  Document,
  StyleSheet,
  PDFDownloadLink,
} from "@react-pdf/renderer";

const formatBankAddress = (order) => {
  return `${order.bank_street || ""}, ${order.bank_street1 || ""}, ${order.bank_city || ""}, ${order.bank_state || ""}, ${order.bank_country || ""} - ${order.bank_zip || ""}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";

  if (typeof dateStr === "string" && dateStr.startsWith("['")) {
    try {
      const extracted = JSON.parse(dateStr.replace(/'/g, '"'));
      dateStr = extracted[0];
    } catch (e) {
      return "Invalid date";
    }
  }

  const date = new Date(dateStr);
  return isNaN(date.getTime())
    ? "Invalid date"
    : date.toISOString().slice(0, 10);
};


const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: "Helvetica",
    backgroundColor: "#fdfdfd",
  },
  section: {
    marginBottom: 20,
    paddingBottom: 10,
    borderBottom: "1pt solid #ccc",
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#2c3e50",
  },
  text: {
    marginBottom: 2,
    color: "#333",
  },
  bold: {
    fontWeight: "bold",
    color: "#2c3e50",
  },
  table: {
    display: "table",
    width: "100%",
    marginTop: 8,
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#ccc",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeader: {
    backgroundColor: "#e3f2fd",
    fontWeight: "bold",
    color: "#0d47a1",
  },
  tableCell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    padding: 4,
    flexGrow: 1,
    flexBasis: 0,
    fontSize: 9,
    wordWrap: "break-word",
  },
});


const PDFOrderSection = ({ order }) => {
  const lines = order.order_lines || [];
  const agents = order.agents || [];

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Purchase Order: {order.name}</Text>
      {/* <Text style={styles.text}>
       PO State:({order.is_linked ? "Linked" : "Unlinked"})
     </Text> */}
      <Text style={styles.text}>Buyer: {order.partner_name}</Text>
      <Text style={styles.text}>Order Date: {formatDate(order.date_order)}</Text>
      <Text style={styles.text}>Currency: {order.currency_name}</Text>
      <Text style={styles.text}>Payment Terms: {order.payment_term_name}</Text>
      <Text style={styles.text}>Packing: {order.packing_name || "N/A"}</Text>
      <Text style={styles.text}>
        Bank: {order.bank_name || "N/A"} (IFSC: {order.ifsc_code || "N/A"})
      </Text>
      <Text style={styles.text}>Address: {formatBankAddress(order)}</Text>
      <Text style={styles.text}>Account Number: {order.acc_number || "N/A"}</Text>

      {agents.length > 0 && (
        <>
          <Text style={[styles.bold, { marginTop: 6 }]}>Agents:</Text>
          {agents.map((agent, i) => (
            <Text key={i} style={styles.text}>
              - {agent.agent_name} ({agent.agent_type_name}): {agent.agent_com}
            </Text>
          ))}
        </>
      )}

      {lines.length > 0 && (
        <>
          <Text style={[styles.bold, { marginTop: 6 }]}>Order Lines:</Text>
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.tableCell}>Product</Text>
              <Text style={styles.tableCell}>Qty</Text>
              <Text style={styles.tableCell}>UOM</Text>
              <Text style={styles.tableCell}>Unit Price</Text>
              <Text style={styles.tableCell}>Tax</Text>
              <Text style={styles.tableCell}>Container</Text>
              <Text style={styles.tableCell}>Port Discharge</Text>
              <Text style={styles.tableCell}>Delivery</Text>
            </View>
            {lines.map((line, idx) => (
              <View key={idx} style={styles.tableRow}>
                <Text style={styles.tableCell}>{line.product_name}</Text>
                <Text style={styles.tableCell}>{line.quantity}</Text>
                <Text style={styles.tableCell}>{line.product_uom_name}</Text>
                <Text style={styles.tableCell}>{line.price_unit}</Text>
                <Text style={styles.tableCell}>{line.taxes_name || "N/A"}</Text>
                <Text style={styles.tableCell}>{line.container_qty} {line.container_qty_uom_name}</Text>
                <Text style={styles.tableCell}>
                  {line.sale_order_lines?.[0]?.port_discharge_name || "N/A"}
                </Text>
                <Text style={styles.tableCell}>{formatDate(line.product_date)}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.bold, { marginTop: 12 }]}>Sales Order Details:</Text>
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.tableCell}>Sales Order</Text>
              <Text style={styles.tableCell}>Customer</Text>
              <Text style={styles.tableCell}>Port Shipment</Text>
              <Text style={styles.tableCell}>Port Discharge</Text>
              <Text style={styles.tableCell}>Container Qty</Text>
              <Text style={styles.tableCell}>Quantity</Text>
              {/* <Text style={styles.tableCell}>State</Text> */}
              <Text style={styles.tableCell}>Delivery Dates</Text>
            </View>
            {lines.map((line, idx) =>
              line.sale_order_lines?.map((sol, sidx) => (
                <View key={`${idx}-${sidx}`} style={styles.tableRow}>
                  <Text style={styles.tableCell}>{sol.name || "N/A"}</Text>
                  <Text style={styles.tableCell}>{sol.customer || "N/A"}</Text>
                  <Text style={styles.tableCell}>{sol.port_shipment_name || "N/A"}</Text>
                  <Text style={styles.tableCell}>{sol.port_discharge_name || "N/A"}</Text>
                  <Text style={styles.tableCell}>
                    {line.container_qty} {line.container_qty_uom_name}
                  </Text>
                  <Text style={styles.tableCell}>{sol.quantity}</Text>
                  {/* <Text style={styles.tableCell}>{sol.state}</Text> */}
                  <Text style={styles.tableCell}>
                    {formatDate(
                      Array.isArray(sol.shipment_date)
                        ? sol.shipment_date.length > 0
                          ? sol.shipment_date[0]
                          : null
                        : sol.shipment_date
                    )}

                  </Text>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </View>
  );
};

const PDFDocument = ({ orderData }) => {
  const filteredOrders = orderData.filter((item) => {
    const lines = item?.order?.order_lines || [];

    return lines.some((line) => Array.isArray(line.sale_order_lines) && line.sale_order_lines.length > 0);
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {filteredOrders.map((item, index) => (
          <PDFOrderSection key={index} order={item.order || {}} />
        ))}
      </Page>
    </Document>
  );
};


const WebOrderSection = ({ order }) => {
  const lines = order.order_lines || [];
  const agents = order.agents || [];

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title text-primary">
          {order.name}
        </h5>

        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-6"><strong>Supplier:</strong> {order?.partner_name || order.buyer}</div>
            <div className="col-6"><strong>Order Date:</strong> {formatDate(order.date_order)}</div>
          </div>
          <div className="row mb-2">
            <div className="col-6"><strong>Currency:</strong> {order.currency_name}</div>
            <div className="col-6"><strong>Payment Terms:</strong> {order.payment_term_name}</div>
          </div>
          <div className="row mb-2">
            <div className="col-6"><strong>Packing:</strong> {order.packing_name || "N/A"}</div>
            <div className="col-6"><strong>Account #:</strong> {order.acc_number || "N/A"}</div>
          </div>
          <div className="row mb-2">
            <div className="col-6">
              <strong>Bank:</strong> {order.bank_name} (IFSC: {order.ifsc_code})
            </div>
            <div className="col-6">
              <strong>Address:</strong> {formatBankAddress(order)}
            </div>
          </div>
        </div>

        {agents.length > 0 && (
          <div className="mt-3">
            <h6 className="text-secondary">Agents</h6>
            <ul className="mb-2">
              {agents.map((agent, i) => (
                <li key={i}>
                  {agent.agent_name} ({agent.agent_type_name}): {agent.agent_com}
                </li>
              ))}
            </ul>
          </div>
        )}

        {lines.length > 0 && (
          <div className="mt-3">
            <h6 className="text-secondary">Order Lines</h6>
            <div className="table-responsive">
              <table className="table table-bordered table-sm mt-2">
                <thead className="table-light">
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>UOM</th>
                    <th>Unit Price</th>
                    <th>Tax</th>
                    <th>Container</th>
                    <th>Port Discharge</th>
                    <th>Delivery</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, idx) => (
                    <tr key={idx}>
                      <td>{line.product_name}</td>
                      <td>{line.quantity}</td>
                      <td>{line.product_uom_name}</td>
                      <td>{line.price_unit} {order.currency_name}</td>
                      <td>{line.taxes_name}</td>
                      <td>{line.container_qty} {line.container_qty_uom_name}</td>
                      <td>{line.sale_order_lines?.[0]?.port_discharge_name || "N/A"}</td>
                      <td>{formatDate(line.product_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {lines.some((line) => line.sale_order_lines?.length > 0) && (
              <div className="mt-4">
                <h6 className="text-secondary">Sales Order Details</h6>
                <div className="table-responsive">
                  <table className="table table-bordered table-sm mt-2">
                    <thead className="table-light">
                      <tr>
                        <th>Sales Order</th>
                        <th>Customer</th>
                        <th>Port Shipment</th>
                        <th>Port Discharge</th>
                        <th>Quantity</th>
                        <th>State</th>
                        <th>Delivery Dates</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line, idx) =>
                        line.sale_order_lines?.map((sol, sidx) => (
                          <tr key={`${idx}-${sidx}`}>
                            <td>{sol.name || "N/A"}</td>
                            <td>{sol.customer || "N/A"}</td>
                            <td>{sol.port_shipment_name || "N/A"}</td>
                            <td>{sol.port_discharge_name || "N/A"}</td>
                            <td>{sol.quantity}</td>
                            <td>{sol.state}</td>
                            <td>
                              {formatDate(
                                Array.isArray(sol.shipment_date)
                                  ? sol.shipment_date.length > 0
                                    ? sol.shipment_date[0]
                                    : null
                                  : sol.shipment_date
                              )}

                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const OrderDisplayWithPDF = ({ orderData }) => {
  return (
    <div className="p-6 space-y-10 ">
     <div className="dwld-btn">
      <div> <PDFDownloadLink
        document={<PDFDocument orderData={orderData} />}
        fileName="purchase_orders.pdf"
        className="btn btn-primary text-white"
      >
        {({ loading }) => (loading ? "Preparing PDF..." : "Download PDF")}
      </PDFDownloadLink></div>
     </div>

      {orderData.map((item, index) => (
        <WebOrderSection key={index} order={item.order || {}} />
      ))}
    </div>
  );
};

export default OrderDisplayWithPDF;
