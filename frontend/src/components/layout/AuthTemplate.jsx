import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import { useEffect } from 'react';
import { UtilsService } from '../../services';
import { useDispatch } from 'react-redux';
import { Agent, Buyer, Supplier, BuyerCurrency, PaymentTerms, PortDischarge, PortShipment, ShipmentTerms, Products, Uom,Tax,Currency,BankDetails,MasterBank,ProductCategory,PackingMaster,Country,State,LcReportMaster } from '../../redux/slices';
import { useApi } from '../../hooks';

export default function AuthTemplate({ children }) {

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const api=useApi();

  useEffect(() => {

    let user = UtilsService.getParsedLocalStorage('user');
    if (!user) {
      navigate('/');
    } else {
      getAllMasterList();
    }

  }, [dispatch]);

  const getAllMasterList = async () => {
   
    dispatch(Agent.actions(api));
    dispatch(Buyer.actions(api));
    dispatch(Supplier.actions(api));
    dispatch(BuyerCurrency.actions(api));
    dispatch(PaymentTerms.actions(api));
    dispatch(PortDischarge.actions(api));
    dispatch(PortShipment.actions(api));
    dispatch(ShipmentTerms.actions(api));
    dispatch(Products.actions(api));
    dispatch(Uom.actions(api));
    dispatch(Tax.actions(api));
    dispatch(Currency.actions(api));
    dispatch(BankDetails.actions.fetchBankDetails(api));
    dispatch(MasterBank.actions(api));
    dispatch(ProductCategory.actions(api));
    dispatch(PackingMaster.actions(api));
    dispatch(Country.actions(api));
    dispatch(State.actions(api));
    dispatch(LcReportMaster.actions(api));
  }

  return (
    <>
      <div className='page'>
        <div className='page-main'>
          <div className="app-sidebar__overlay" data-bs-toggle="sidebar"></div>
          <Sidebar />
          <Header />
          <div className="app-content">
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
