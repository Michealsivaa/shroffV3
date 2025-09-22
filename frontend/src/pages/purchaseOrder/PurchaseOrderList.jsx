import { useEffect, useState } from "react";
import { Table, CustomDateRangePicker, ViewPurchaseOrderSales } from "../../components";
import { UtilsService } from "../../services";
import { Link, useSearchParams } from "react-router-dom";
import { useApi } from "../../hooks";

export default function PurchaseOrderList() {

  const defaultDate = UtilsService.getLastWeekDays();
  const [searchParams] = useSearchParams();
  const [data, setData] = useState([]);
  const [params, setParams] = useState({ created_date: defaultDate, page: 1, limit: 10, state: searchParams.get('state') || null });
  const [totalRecords, setTotalRecords] = useState(0);
  const user = UtilsService.getParsedLocalStorage("user");
  const apiService = useApi();
  const [modal, setModal] = useState({ show: false });

  const columns = [
    { key: "#", header: "#", render: (row) => <Link to={`/purchase-order/${row.purchase_order_id}`}><i className="fa fa-pencil" aria-hidden="true"></i></Link> },
    { key: "purchase_order_name", header: "Purchase Order" },
    { key: "partner_name", header: "Supplier" },
    { key: "date_order", header: "Order Date" },
    { key: "state", header: "Status", render: (row) => <span className={UtilsService.getBadgeClass(row.state)}>{row.state}</span> },
    {key:"is_linked",header:"Direct Link",render:(row)=><span className={row.is_linked?'badge bg-success text-capitalize':'badge bg-warning text-capitalize'}>{row.is_linked?'Yes':'No'}</span>},
    {
      key: "View",
      header: "Action",
      render: (row) => {
        return row.state !== 'not linked' ? (
          <a
            onClick={(event) => handleViewSales(event, row)}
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

  const handleViewSales = async (event, row) => {
    try {
      event.stopPropagation();
      let { sale_orders = [],purchase_orders=[] } = await apiService.viewPoLinkedSales({sales_id:(row.sale_orders||[]).join(','),po_id:row.purchase_order_id});
      setModal({ show: true, list: sale_orders,po:purchase_orders[0] })
    } catch (error) {

    }
  };

  const handleClose = () => {
    setModal({ show: false });
  }

  const fetchData = async (requestParams) => {
    try {
      const response = await apiService.getPurchaseOrderList(requestParams);
      setData(response?.orders || []);
      setTotalRecords(response?.total_records || 0);
    } catch (error) {
      setData([]);
      setTotalRecords(0);
    }
  };

  // useEffect(() => {
  //   setParams((prev) => ({
  //     ...prev,
  //     state: searchParams.get('state') || null,
  //   }));
  // }, [searchParams]);

  useEffect(() => {
    if (user && typeof user === "object") {
      const newParams = { ...params };
      if (newParams.created_date) {
        newParams.start_date = UtilsService.covertToISODate(newParams.created_date[0]);
        newParams.end_date = UtilsService.covertToISODate(newParams.created_date[1]);
        delete newParams.created_date;
      }
      newParams.state = params.state ? params.state : searchParams.get('state') || null;
      const { company_id, year_range } = user;
      fetchData({ ...newParams, company_id, year_range });
    }
  }, [params, searchParams]);

  const handleParamChanges = (updatedParams) => {
    setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
  };

  return (
    <>
      {modal.show && <ViewPurchaseOrderSales data={modal} closeModal={handleClose} />}
      <div className="side-app">

        <div className="page-header">
          <div>
            <h1 className="page-title">Purchase Order</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <Link to={'/purchase-order/create'} className="btn btn-primary btn-icon text-white">
              <span>
                <i className="fa fa-plus"></i>
              </span> Add Purchase Order
            </Link>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">
                <form>
                  <div className="row">
                    <div className="col-12 col-lg-5">
                      <label className="col-form-label form-label">PO Created Date</label>
                      <div className="form-group">
                        <CustomDateRangePicker value={params.created_date}
                          onChange={(event) => handleParamChanges({ created_date: event })} />

                      </div>
                    </div>
                    <div className="col-12 col-lg-5">
                      <label className="col-form-label form-label">Status</label>
                      <div className="form-group">
                        <select className="form-select" name="state" value={params.state}
                          onChange={(event) => handleParamChanges({ state: event.target.value })}>
                          <option value={null}>Select Status</option>
                          <option value="not_linked">Not Linked</option>
                          <option value="partially_linked">Partially Linked</option>
                        </select>
                      </div>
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
                    navigation={'/purchase-order'}
                    navigationKey={'purchase_order_id'}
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

