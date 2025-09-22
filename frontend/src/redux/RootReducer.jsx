import { combineReducers } from '@reduxjs/toolkit';
import { Company,Agent,Supplier,Buyer,BuyerCurrency,PaymentTerms,PortDischarge,PortShipment,ShipmentTerms,Products,Uom,Tax,Currency,BankDetails,MasterBank,ProductCategory,PackingMaster,Country,State,LcReportMaster } from './slices';

const appReducer = combineReducers({
  company: Company.reducer,
  agent: Agent.reducer,
  supplier: Supplier.reducer,
  buyer: Buyer.reducer,
  buyerCurrency: BuyerCurrency.reducer,
  paymentTerms: PaymentTerms.reducer,
  portDischarge: PortDischarge.reducer,
  portShipment: PortShipment.reducer,
  shipmentTerms: ShipmentTerms.reducer,
  products: Products.reducer,
  uom:Uom.reducer,
  tax:Tax.reducer,
  currency:Currency.reducer,
  bank:BankDetails.reducer,
  masterBank:MasterBank.reducer,
  productCategory:ProductCategory.reducer,
  packingMaster:PackingMaster.reducer,
  states:State.reducer,
  country:Country.reducer,
  lcReportMaster:LcReportMaster.reducer,

});

const rootReducer = (state, action) => {
  if (action.type === 'RESET_STORE') {
    state = undefined;
  }
  return appReducer(state, action);
};

export default rootReducer;
