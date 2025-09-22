import { useEffect, useState } from "react";
import { MasterForm, Table } from "../../../components";
import { useApi } from "../../../hooks";
import { showToast } from "../../../services";

export default function BillOfExchangeList() {
  const [data, setData] = useState([]);
  const [params, setParams] = useState({ page: 1, limit: 10 });
  const [totalRecords, setTotalRecords] = useState(0);
  const apiService = useApi();
  const [modal, setModal] = useState({ show: false });

 const columns = [
      {key:"index",header:"#"},
    { key: "name", header: "Documents",sortable: true },
    { key: "action", header: "Action", render: (row) => <span>
        <i onClick={() => openModal(row.id)} className="fa fa-pencil text-success" aria-hidden="true"></i> &nbsp;
        <i onClick={() => handleDelete(row.id)} className="fa fa-trash-o text-danger" aria-hidden="true"></i> 
    </span>},
  ];

  const fetchData = async (requestParams) => {
    try {
      const response = await apiService.getBillOfExchange(requestParams);

      setData(response?.bill_of_exchange || []);
     
      setTotalRecords(response?.total || 0);
    } catch (error) {
      setData([]);
      setTotalRecords(0);
    }
  };

  useEffect(() => {
    fetchData(params);
  }, [params]);

  const handleParamChanges = (updatedParams) => {
    setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
  };

  const openModal = async (id) => {
    try {
      const { Results ={}} = id
        ? (await apiService.viewBillOfExchangeById(id))
        : {};
      setModal({ ...Results, show: true });
      
    } catch (error) {
      setModal({ show: true });
    }
  };


  const closeModal = () => {
    setModal({ show: false })
  }

  const handleSubmit = async (formdata) => {
 
    try {
      const request = { name: formdata.name };
      // console.log(request)
      const apiCall = formdata.id
        ? apiService.updateBillOfExchange(request, formdata.id)
        : apiService.CreateBillOfExchange(request);

      await apiCall;

   
      
      fetchData(params);
    } catch (error) {
      showToast(error.message, 'error')
    } finally {
      closeModal();
    }
  };

  useEffect(() => {
  // console.log("Fetched Data:", data);
}, [data]);

const handleDelete = async (id) => {

  try {
    await apiService.DeleteBillOfExchangeById(id);
    showToast("Deleted successfully", "success");
    fetchData(params);
  } catch (error) {
    showToast(error.message || "Delete failed", "error");
  }
};

  return (
    <>
      <div className="side-app">
        {modal.show && <MasterForm data={modal} title="Bill Of Exchange" closeModal={closeModal} handleSubmit={handleSubmit} />}
        <div className="page-header">
          <div>
            <h1 className="page-title">Bill Of Exchange</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <a className="btn btn-primary btn-icon text-white" onClick={() => openModal(undefined)}>
              <span>
                <i className="fa fa-plus"></i>
              </span> Add
            </a>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">

                <div className=" table-responsive">
                  <Table
                    columns={columns}
                    data={data}
                    params={params}
                    handleChanges={handleParamChanges}
                    totalCount={totalRecords}
                    paginationEnabled="true"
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
