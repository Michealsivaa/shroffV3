import { useEffect, useState } from "react";
import { AutocompleteInput, Table, CustomDateRangePicker } from "../../components";
import { Link, useNavigate } from "react-router-dom";
import { useApi, useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { UtilsService } from "../../services";

export default function SalesContractList() {

  const defaultDate = UtilsService.getLastWeekDays();
  const user = UtilsService.getParsedLocalStorage("user");
  const defaultParams = { created_date: defaultDate, page: 1, limit: 10, company_id: user.company_id || null };
  const defaultFilterParams = { buyer_id: null, sale_order_id: null, created_date: defaultDate };
  const [data, setData] = useState([]);
  const [params, setParams] = useState(defaultParams);
  const [totalRecords, setTotalRecords] = useState(0);
  const [count, setCounts] = useState({ not_linked_count: 0, partially_linked_count: 0 })
  const [buyer, setBuyer] = useState([]);
  const [sales, setSales] = useState([]);
  const { values, errors, handleMatChange, isFormValid, updateField } = useForm(defaultFilterParams, FormSchema.sales_contract_filter);
  const apiService = useApi();
  const navigate = useNavigate();


  const columns = [
    { key: "#", header: "#", render: (row) => <Link to={`/sales-contract/${row.id}`}><i className="fa fa-pencil" aria-hidden="true"></i></Link> },
    { key: "name", header: "Sales Contract ID" },
    { key: "sale_order_name", header: "Sales ID" },
    { key: "buyer", header: "Buyer" },
  ];

  useEffect(() => {
    (async () => {
      try {
        let { buyers } = await apiService.getContractBuyerList();
        setBuyer(buyers || []);
      } catch (error) {
        setBuyer([]);
      }
    })();
  }, [])

  const fetchData = async (requestParams) => {
    try {
      const { relations, total_records, partially_linked_count, not_linked_count, sale_total_not_linked, sale_total_partially_linked } = await apiService.getSalesContractList(requestParams);
      setData(relations || []);
      setTotalRecords(total_records || 0);
      setCounts({ not_linked_count, partially_linked_count, sale_total_partially_linked, sale_total_not_linked })
    } catch (error) {
      setData([]);
      setTotalRecords(0);
    }
  };

  useEffect(() => {
    const newParams = { ...params };
    newParams.start_date = UtilsService.covertToISODate(newParams.created_date[0]);
    newParams.end_date = UtilsService.covertToISODate(newParams.created_date[1]);
    delete newParams.created_date;
    fetchData(newParams);
  }, [params]);

  const handleParamChanges = (updatedParams) => {
    setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
  };

  const handleFilter = async () => {
    if (await isFormValid()) {
      handleParamChanges({ ...params, ...values });
    }
  }

  const clearFilter = () => {
    setParams(defaultParams);
    updateField(defaultFilterParams);
  }

  useEffect(() => {
    if (!values.buyer_id) return;
    const fetchBuyerSalesList = async () => {
      try {
        const { sale_orders = [] } = await apiService.getContractBuyerSalesList({ buyer_id: values.buyer_id });
        setSales(sale_orders);
      } catch (error) {
        console.error("Error fetching buyer sales list:", error);
        setSales([]);
      }
    };
    fetchBuyerSalesList();
  }, [values.buyer_id]);

  const handleNavigate = (path, type) => {
    navigate(`/${path}?state=${type}`)
  }

  return (
    <>
      <div className="side-app">
        <h1 className="page-title">Sales Contract</h1>
        <div className="page-header">

          <div className="d-flex gap10">
            <div className="card bg-secondary" onClick={() => handleNavigate('sales', 'not_linked')}>
              <div className="card-body custom-card-body">
                <div className="d-flex">
                  <div className="text-white">
                    <h2 className="mb-0 number-font">{count.sale_total_not_linked || 0}</h2>
                    <p className="text-white mb-0 text-nowrap">Total Sales Not Linked</p>
                  </div>

                </div>
              </div>
            </div>
            <div className="card bg-info" onClick={() => handleNavigate('sales', 'partially_linked')}>
              <div className="card-body custom-card-body">
                <div className="d-flex">
                  <div className="text-white">
                    <h2 className="mb-0 number-font">{count.sale_total_partially_linked || 0}</h2>
                    <p className="text-white mb-0">Total Sales Partially Linked</p>
                  </div>

                </div>
              </div>
            </div>
            <div className="card bg-secondary" onClick={() => handleNavigate('purchase-order', 'not_linked')}>
              <div className="card-body custom-card-body">
                <div className="d-flex">
                  <div className="text-white">
                    <h2 className="mb-0 number-font">{count.not_linked_count || 0}</h2>
                    <p className="text-white mb-0">Total Purchase Not Linked</p>
                  </div>

                </div>
              </div>
            </div>
            <div className="card bg-info" onClick={() => handleNavigate('purchase-order', 'partially_linked')}>
              <div className="card-body custom-card-body">
                <div className="d-flex">
                  <div className="text-white">
                    <h2 className="mb-0 number-font">{count.partially_linked_count || 0}</h2>
                    <p className="text-white mb-0">Total Purchase Partially Linked</p>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">

                <form>
                  <div className="row">
                    <div className="col-12 col-lg-3">
                      <label className="col-form-label form-label">Created date</label>
                      <div className="form-group">
                        <CustomDateRangePicker value={values.created_date} onChange={(event) => handleMatChange("created_date", event)} />
                        {errors.created_date && <span className="mathelpertext">{errors.created_date}</span>}
                      </div>
                    </div>

                    <div className="col-12 col-lg-4">
                      <label className="col-form-label form-label">Buyer</label>
                      <AutocompleteInput
                        placeholder="Select Buyer"
                        options={buyer}
                        value={values.buyer_id}
                        onChange={(value) => {
                          handleMatChange("buyer_id", value)
                        }}
                        error={errors.buyer_id}

                      />
                    </div >
                    <div className="col-12 col-lg-3">
                      <label className="col-form-label form-label">Sales ID</label>
                      <AutocompleteInput
                        placeholder="Select Sales"
                        options={sales}
                        value={values.sale_order_id}
                        onChange={(value) => {
                          handleMatChange("sale_order_id", value)
                        }}
                        error={errors.sale_order_id}
                      />
                    </div >
                    <div className="col-4 col-lg-1">
                      <label className="col-form-label form-label">&nbsp;</label>
                      <button type="button" onClick={handleFilter} className="btn btn-primary btn-icon text-white">search</button>

                    </div>
                    <div className="col-4 col-lg-1">
                      <label className="col-form-label form-label">&nbsp;</label>
                      <button type="button" onClick={clearFilter} className="btn btn-success btn-icon text-white">Clear</button>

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
                    navigation={'/sales-contract'}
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

