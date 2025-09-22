import { useCallback, useEffect, useState } from "react";
import { AutocompleteInput, Table, SalesFilterModal, CustomDateRangePicker,ViewSalesPurchaseOrder } from "../../components";
import { UtilsService } from "../../services";
import { Link, useSearchParams } from "react-router-dom";
import { useApi, useForm } from "../../hooks";
import { useSelector } from "react-redux";
import { FormSchema } from "../../schema";

export default function Sales() {
  const defaultDate = UtilsService.getLastWeekDays();
  const [data, setData] = useState([]);
  const [searchParams] = useSearchParams();
  const [modal, setModal] = useState({ show: false });
  const [modalPo, setModalPo] = useState({ show: false });
  const [params, setParams] = useState({ created_date: defaultDate, page: 1, limit: 10, state: searchParams.get('state') || null });
  const { values, handleMatChange, errors, isFormValid } = useForm({}, FormSchema.sales_filter);
  const [totalRecords, setTotalRecords] = useState(0);
  const user = UtilsService.getParsedLocalStorage("user");
  const products = useSelector(state => state.products);
  const apiService = useApi();

  const columns = [
    { key: "#", header: "#", render: (row) => <Link to={`/sales/${row.id}`}><i className="fa fa-pencil" aria-hidden="true"></i></Link> },
    { key: "name", header: "Number" },
    { key: "create_date", header: "Created Date" },
    { key: "buyer", header: "Buyer" },
    { key: "supplier", header: "Supplier" },
    { key: "user", header: "User", render: () => user.name },
    { key: "company", header: "Company" },
    {key:"is_linked",header:"Direct Link",render:(row)=><span className={row.is_linked?'badge bg-success text-capitalize':'badge bg-warning text-capitalize'}>{row.is_linked?'Yes':'No'}</span>},
    { key: "status", header: "Status", render: (row) => <span className={UtilsService.getBadgeClass(row.state)}>{row.state}</span> },
    {
      key: "View",
      header: "Action",
      render: (row) => {
        return row.state !== 'not linked' ? (
          <a
            onClick={(event) => handlePOView(event, row)}
            className="btn btn-success btn-sm rounded-11 me-2"
            title="View Linked Sales"
          >
            <i className="fa fa-eye text-light" aria-hidden="true"></i>
          </a>
        ) : (
          <span></span>
        );
      }
    }
  ];

  // useEffect(() => {
  //   setParams((prev) => ({
  //     ...prev,
  //     state: searchParams.get('state') || null,
  //   }));
  // }, [searchParams]);

  const fetchData = useCallback(async (requestParams) => {
    try {
      const response = await apiService.getSalesList(requestParams);
      setData(response?.results || []);
      setTotalRecords(response?.total_records || 0);
    } catch (error) {
      setData([]);
      setTotalRecords(0);
    }
  }, [apiService]);

  useEffect(() => {
    if (user && typeof user === "object") {
      const newParams = { ...params };
      if (newParams.created_date) {
        newParams.start_date = UtilsService.covertToISODate(newParams.created_date[0]);
        newParams.end_date = UtilsService.covertToISODate(newParams.created_date[1]);
        delete newParams.created_date;
      }
      const { company_id, year_range } = user;
      newParams.state=params.state?params.state:searchParams.get('state') || null;
      fetchData({ ...newParams, company_id, year_range });
    }
  }, [params,searchParams]);

  const handleParamChanges = (updatedParams) => {
    setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
  };

  const handleFilter = async () => {
    if (!await isFormValid()) return null;
    try {
      let { sale_orders } = await apiService.getSalesFilterByProductId(values);
      setModalPo({ show: true, list: sale_orders });
    } catch (error) {
      setModalPo({});
    }
  }
  const closeModal = () => {
    setModal({ show: false });
  }

  const closeModalPo = () => {
    setModalPo({ show: false });
  }

  const handlePOView = async (event, row) => {
    try {
      event.stopPropagation();
      let { sale_orders = [],purchase_orders=[] } = await apiService.viewPoLinkedSales({sales_id:row.id,po_id:(row.purchase_orders || []).join(',')});
      setModalPo({ show: true, list: purchase_orders,sales:sale_orders[0] })
    } catch (error) {

    }
  };


  return (
    <>
      {modal.show && <SalesFilterModal data={modal} closeModal={closeModal} />}
      {modalPo.show && <ViewSalesPurchaseOrder data={modalPo} closeModal={closeModalPo} />}
      <div className="side-app">

        <div className="page-header">
          <div>
            <h1 className="page-title">Sale Confirmation</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <Link to={'/sales/create'} className="btn btn-primary btn-icon text-white">
              <span>
                <i className="fa fa-plus"></i>
              </span> Add Sales
            </Link>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">

                <form className="row" autoComplete="off">
                  <div className="row col-6">

                    <div className="col-12 col-lg-7">
                      <label className="col-form-label form-label">Sales Created Date</label>
                      <div className="form-group">
                        <CustomDateRangePicker value={params.created_date} 
                         onChange={(event) => handleParamChanges({ created_date: event })} />
                      </div>
                    </div >
                    <div className="col-12 col-lg-5">
                      <label className="col-form-label form-label">Status</label>
                      <div className="form-group">
                        <select className="form-select" name="state" value={params.state} 
                        onChange={(event) => handleParamChanges({ state: event.target.value })}>
                          <option value={null}>Select Status</option>
                          <option value="not_linked">Not Linked</option>
                          <option value="partially_linked">Partially Linked</option>
                          <option value="linked">Linked</option>
                        </select>
                      </div>
                    </div>

                  </div>
                  {/*<div className="row col-6">

                    <div className="col-12 col-lg-10">
                      <label className="col-form-label form-label">Products</label>
                      <AutocompleteInput
                        placeholder="Select Product"
                        options={products.data || []}
                        value={values.product_id}
                        onChange={(value) => {
                          handleMatChange("product_id", value)
                        }}
                        error={errors.product_id}
                      />
                    </div >
                    <div className="col-4 col-lg-2">
                      <label className="col-form-label form-label">&nbsp;</label>
                      <button type="button" onClick={handleFilter} className="btn btn-primary btn-icon text-white">search</button>
                    </div>

                  </div>*/}
                </form>
                <div className="table-responsive">
                  <Table
                    columns={columns}
                    data={data}
                    params={params}
                    handleChanges={handleParamChanges}
                    totalCount={totalRecords}
                    navigation={'/sales'}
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
