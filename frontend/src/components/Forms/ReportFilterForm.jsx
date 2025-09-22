// components/Forms/ReportFilterForm.jsx
import { useSelector } from "react-redux";
import { CustomDateRangePicker, MultiSelectInput } from '../../components/';


export default function ReportFilterForm({ values, handleMatChange, handleSearch, clearFilter, buyerError, setBuyerError }) {
  const agent = useSelector((state) => state.agent);
  const buyer = useSelector((state) => state.buyer);
  const supplier = useSelector((state) => state.supplier);

  return (
    <div className="row">
      <div className="col-lg-4 col-md-6 col-4">
        <label className="col-form-label form-label">Created Date</label>
        <CustomDateRangePicker
          value={values.created_date}
          onChange={(event) => handleMatChange("created_date", event)}
        />
      </div>

      <div className="col-lg-4 col-md-6 col-4">
        <label className="col-form-label form-label">Agent</label>
        <MultiSelectInput
          options={agent.data || []}
          value={values.agent}
          withoutagent={true}
          placeholder="Select Agent"
          onChange={(value) => handleMatChange("agent", value)}
        />
      </div>

      <div className="col-lg-4 col-md-6 col-4">
        <label className="col-form-label form-label">Supplier</label>
        <MultiSelectInput
          options={supplier.data || []}
          value={values.supplier}
          placeholder="Select Supplier"
          onChange={(value) => handleMatChange("supplier", value)}
        />
      </div>

      <div className="col-lg-4 col-md-6 col-4">
        <label className="col-form-label form-label">Buyer</label>
        <MultiSelectInput
          options={buyer.data || []}
          value={values.buyer}
          placeholder="Select Buyer"
          onChange={(value) => {
            if (!values.supplier || values.supplier.length === 0) {
              setBuyerError("Please select at least one Supplier first.");
              return;
            }
            setBuyerError(null);
            handleMatChange("buyer", value);
          }}
        />
        {buyerError && (
          <small style={{ color: "red", fontSize: "12px" }}>{buyerError}</small>
        )}
      </div>

      <div className="col-4 col-lg-1">
        <label className="col-form-label form-label">&nbsp;</label>
        <button type="button" onClick={handleSearch} className="btn btn-primary btn-icon text-white">
          Search
        </button>
      </div>

      <div className="col-4 col-lg-1">
        <label className="col-form-label form-label">&nbsp;</label>
        <button type="button" onClick={clearFilter} className="btn btn-success btn-icon text-white">
          Clear
        </button>
      </div>
    </div>
  );
}
