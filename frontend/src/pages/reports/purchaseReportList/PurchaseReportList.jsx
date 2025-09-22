import { useState } from "react";
import { useApi, useForm } from "../../../hooks";
import { UtilsService } from "../../../services";
import { FormSchema } from "../../../schema";
import PDFDownload from "../../../components/Forms/PdfTemplate";
import ReportFilterForm from "../../../components/Forms/ReportFilterForm"; // <-- New

export default function PurchaseReportList({ initialValue }) {
  const user = UtilsService.getParsedLocalStorage("user");
  const api = useApi();

  const [pdfParams, setPdfParams] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [buyerError, setBuyerError] = useState(null);

  const { values, handleMatChange, updateField } = useForm(
    { supplier_id: user.company_id, ...initialValue },
    FormSchema.sales
  );

  const handleSearch = async () => {
    const newParams = { ...values };

    if (newParams.created_date?.length === 2) {
      newParams.start_date = UtilsService.covertToISODate(newParams.created_date[0]);
      newParams.end_date = UtilsService.covertToISODate(newParams.created_date[1]);
      delete newParams.created_date;
    }

    const rawParams = {
      agent_id: values.agent?.includes("__WITHOUT_AGENTS__") && values.agent.length === 1
      ? "__WITHOUT_AGENTS__"
      : values.agent?.filter(id => id !== "__WITHOUT_AGENTS__"),
      buyer_id: newParams.buyer,
      seller_id: newParams.supplier,
      company_id: user.company_id,
      startDate: newParams.start_date,
      endDate: newParams.end_date,
    };

    const params = Object.fromEntries(
      Object.entries(rawParams).filter(([_, value]) => {
        if (Array.isArray(value)) return value.length > 0;
        return value !== undefined && value !== null && value !== "";
      }).map(([key, value]) => [key, Array.isArray(value) ? value.join(",") : value])
    );

    setPdfParams(params);

    try {
      const { Results = [] } = await api.getPurchaseReport(params);
      setOrderData(Results);
    } catch (err) {
      console.error("Error fetching order data:", err);
      setOrderData(null);
    }
  };

  const clearFilter = () => {
    updateField({ buyer: null, agent: null, supplier: null, created_date: null });
    setPdfParams(null);
    setOrderData(null);
  };

  return (
    <div className="side-app">
      <form autoComplete="off">
        <h1 className="page-title">Purchase Reports</h1>
        <ReportFilterForm
          values={values}
          handleMatChange={handleMatChange}
          handleSearch={handleSearch}
          clearFilter={clearFilter}
          buyerError={buyerError}
          setBuyerError={setBuyerError}
        />
      </form>

      {orderData && orderData.length > 0 ? (
        <div style={{ marginTop: "30px" }}>
          <PDFDownload orderData={orderData} />
        </div>
      ) : orderData !== null && orderData.length === 0 ? (
        <div className="text-center text-muted mt-5" style={{ fontSize: "16px" }}>
          No records found.
        </div>
      ) : null}
    </div>
  );
}
