import { useEffect, useState } from "react";
import { AutocompleteInput, Table, CustomDateRangePicker } from "../../components";
import { UtilsService } from "../../services";
import { FormSchema } from "../../schema";
import { useApi, useForm } from "../../hooks";

export default function OrderCancelList() {
  const defaultDate = UtilsService.getLastWeekDays();
  const [data, setData] = useState([]);
  const [params, setParams] = useState({ created_date: defaultDate, page: 1, limit: 10 });
  const [totalRecords, setTotalRecords] = useState(0);
  const { values, handleMatChange } = useForm({ created_date: defaultDate }, FormSchema.order_cancel_filter);
  const [buyers, setBuyers] = useState([]);
  let user = UtilsService.getParsedLocalStorage('user');
  const apiService = useApi();

  const columns = [
    { key: "index", header: "#" },
    { key: "sale_order_name", header: "Sales ID" },
    { key: "product_name", header: "Product" },
    { key: "buyer_name", header: "Buyer" },
    { key: "supplier_name", header: "Supplier" },
    { key: "original_qty", header: "Container Qty" },
    { key: "cancel_qty", header: "Cancel Container Qty" },
  ];

  useEffect(() => {
    const fetchBuyers = async () => {
      try {
        let { buyers } = await apiService.getBuyerBySupplierId(user.company_id);
        setBuyers(buyers || []);
      } catch (error) {
        setBuyers([]);
      }
    };

    fetchBuyers();
  }, []);


  const fetchData = async (requestParams) => {
    try {
      const response = await apiService.getOrderCancelList(requestParams);
      setData(response?.data || []);
      setTotalRecords(response?.pagination?.total_cancelled_products || 0);
    } catch (error) {
      setData([]);
      setTotalRecords(0);
    }
  };

  useEffect(() => {
    const newParams = { ...params };
    if (newParams.created_date) {
      newParams.start_date = UtilsService.covertToISODate(newParams.created_date[0]);
      newParams.end_date = UtilsService.covertToISODate(newParams.created_date[1]);
      delete newParams.created_date;
    }
    fetchData(newParams);
  }, [params]);

  const handleParamChanges = (updatedParams) => {
    setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
  };

  const handleSearch = () => {
    handleParamChanges(values)
  }

  return (
    <>
      <div className="side-app">

        <div className="page-header">
          <div>
            <h1 className="page-title">Order Cancellation</h1>
          </div>
          {/* <div className="ms-auto pageheader-btn">
            <Link to={'/order-cancel-create'} className="btn btn-primary btn-icon text-white">
              <span>
                <i className="fa fa-plus"></i>
              </span> Add
            </Link>
          </div> */}
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">
                <form>
                  <div className="row">
                    <div className="col-12 col-lg-5">
                      <label className="col-form-label form-label">Order Cancel Date</label>
                      <div className="form-group">
                        <CustomDateRangePicker value={values.created_date} onChange={(event) => handleMatChange("created_date", event)} />

                      </div>
                    </div>
                    <div className="col-12 col-lg-5">
                      <label className="col-form-label form-label">Buyer</label>
                      <AutocompleteInput
                        placeholder="Select Buyer"
                        options={buyers}
                        value={values.buyer_id}
                        onChange={(value) => {
                          handleMatChange("buyer_id", value)
                        }}
                      />
                    </div >
                    <div className="col-4 col-lg-2">
                      <label className="col-form-label form-label">&nbsp;</label>
                      <button type="button" onClick={handleSearch} className="btn btn-primary btn-icon text-white">search</button>
                    </div>

                  </div>
                </form>
                <div className="table-responsive">
                  <Table
                    columns={columns}
                    data={data}
                    params={params}
                    handleChanges={handleParamChanges}
                    totalCount={totalRecords}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
