// components/sales/SalesOrderTemplate.jsx
import { View, Text, PDFDownloadLink, Document, Page } from "@react-pdf/renderer";
// import styles from "../pdfStyles";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return isNaN(date) ? "" : date.toLocaleDateString("en-GB");
};

const formatBankAddress = (order) => {
  return [
    order.bank_street,
    order.bank_street1,
    order.bank_city,
    order.bank_state,
    order.bank_country,
    order.bank_zip
  ]
    .filter(Boolean)
    .join(", ");
};

export const PDFSalesOrderSection = ({ order }) => {
  const products = order.products || [];
  const agents = order.agents || [];

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Sales Order: {order.name}</Text>
      <Text style={styles.text}>Buyer: {order.buyer}</Text>
      <Text style={styles.text}>Order Date: {formatDate(order.create_date)}</Text>
      <Text style={styles.text}>Currency: {order.currency_name}</Text>
      <Text style={styles.text}>Payment Terms: {order.payment_term_name}</Text>
      <Text style={styles.text}>Packing: {order.packing_name || "N/A"}</Text>
      <Text style={styles.text}>Bank: {order.bank_name} (IFSC: {order.ifsc_code})</Text>
      <Text style={styles.text}>Address: {formatBankAddress(order)}</Text>
      <Text style={styles.text}>Account Number: {order.acc_number}</Text>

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

      {products.length > 0 && (
        <>
          <Text style={[styles.bold, { marginTop: 6 }]}>Products:</Text>
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.tableCell}>Product</Text>
              <Text style={styles.tableCell}>Qty</Text>
              <Text style={styles.tableCell}>UOM</Text>
              <Text style={styles.tableCell}>Unit Price</Text>
              <Text style={styles.tableCell}>Subtotal</Text>
              <Text style={styles.tableCell}>Container</Text>
              <Text style={styles.tableCell}>Delivery</Text>
            </View>
            {products.map((prod, idx) => (
              <View key={idx} style={styles.tableRow}>
                <Text style={styles.tableCell}>{prod.product_name}</Text>
                <Text style={styles.tableCell}>{prod.quantity}</Text>
                <Text style={styles.tableCell}>{prod.product_uom_name}</Text>
                <Text style={styles.tableCell}>{prod.price_unit}</Text>
                <Text style={styles.tableCell}>{prod.subtotal}</Text>
                <Text style={styles.tableCell}>{prod.container_qty} {prod.container_qty_uom_name}</Text>
                <Text style={styles.tableCell}>{formatDate(prod.product_date)}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

export const WebSalesOrderSection = ({ order }) => {
  const products = order.products || [];
  const agents = order.agents || [];

  return (
    <div className="card mb-4">
      <div className="card-body">
        <h5 className="card-title text-primary">{order.name}</h5>

        <div className="container-fluid">
          <div className="row mb-2">
            <div className="col-6"><strong>Buyer:</strong> {order.buyer}</div>
            <div className="col-6"><strong>Order Date:</strong> {formatDate(order.create_date)}</div>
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

        {products.length > 0 && (
          <div className="mt-3">
            <h6 className="text-secondary">Product Lines</h6>
            <div className="table-responsive">
              <table className="table table-bordered table-sm mt-2">
                <thead className="table-light">
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>UOM</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                    <th>Container</th>
                    <th>Delivery</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod, idx) => (
                    <tr key={idx}>
                      <td>{prod.product_name}</td>
                      <td>{prod.quantity}</td>
                      <td>{prod.product_uom_name}</td>
                      <td>{prod.price_unit}</td>
                      <td>{prod.subtotal}</td>
                      <td>{prod.container_qty} {prod.container_qty_uom_name}</td>
                      <td>{formatDate(prod.product_date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const SalesOrderDisplayWithPDF = ({ data }) => {
  const PDFDocument = () => (
    <Document>
      {data.map((item, i) => (
        <Page key={i} size="A4" style={styles.body}>
          <PDFSalesOrderSection order={item.order || {}} />
        </Page>
      ))}
    </Document>
  );

  return (
    <div className="p-6 space-y-10">
      <div className="dwld-btn">
        <PDFDownloadLink
          document={<PDFDocument />}
          fileName="sales_orders.pdf"
          className="btn btn-primary text-white"
        >
          {({ loading }) => (loading ? "Preparing PDF..." : "Download PDF")}
        </PDFDownloadLink>
      </div>

      {data.map((item, index) => (
        <WebSalesOrderSection key={index} order={item.order || {}} />
      ))}
    </div>
  );
};
