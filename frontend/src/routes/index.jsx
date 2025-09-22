import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthTemplate, NoAuthTemplate, Loader } from '../components';

const pages = {
    Login: lazy(() => import('../pages/auth/Login')),

    SalesList: lazy(() => import('../pages/sales/SalesList')),
    SalesEdit: lazy(() => import('../pages/sales/SalesEdit')),
    SalesCreate: lazy(() => import('../pages/sales/SalesCreate')),

    OrderCancelList: lazy(() => import('../pages/orders/OrderCancelList')),
    OrderCancellation: lazy(() => import('../pages/orders/OrderCancellation')),

    PurchaseOrderCreate: lazy(() => import('../pages/purchaseOrder/PurchaseOrderCreate')),
    PurchaseOrderList: lazy(() => import('../pages/purchaseOrder/PurchaseOrderList')),
    PurchaseOrderEdit: lazy(() => import('../pages/purchaseOrder/PurchaseOrderEdit')),

    SalesContractList: lazy(() => import('../pages/salesContract/SalesContractList')),
    SalesContractView: lazy(() => import('../pages/salesContract/SalesContractView')),

    ProductList: lazy(() => import('../pages/masters/products/ProductList')),
    ProductCreate: lazy(() => import('../pages/masters/products/ProductCreate')),
    ProductEdit: lazy(() => import('../pages/masters/products/ProductEdit')),

    CompanyList: lazy(() => import('../pages/masters/company/CompanyList')),
    CompanyCreate: lazy(() => import('../pages/masters/company/CompanyCreate')),
    CompanyEdit: lazy(() => import('../pages/masters/company/CompanyEdit')),

    PortDischargeList: lazy(() => import('../pages/masters/portDischarge/PortDischargeList')),

    UomList: lazy(() => import('../pages/masters/uom/UomList')),

    PaymentTermsList: lazy(() => import('../pages/masters/paymentTerms/PaymentTermsList')),

    ShipmentTermsList: lazy(() => import('../pages/masters/shipmentTerms/ShipmentTermsList')),

    CurrencyList: lazy(() => import('../pages/masters/currency/CurrencyList')),

    PortShipmentList: lazy(() => import('../pages/masters/portShipment/PortShipmentList')),

    UomCategoryList: lazy(() => import('../pages/masters/uomCategory/UomCategoryList')),

    BankList: lazy(() => import('../pages/masters/banks/BankList')),
    AddBank: lazy(() => import('../pages/masters/banks/AddBank')),
    EditBank: lazy(() => import('../pages/masters/banks/EditBank')),

    MasterBankList: lazy(() => import('../pages/masters/masterBank/MasterBankList')),

    MemberList: lazy(() => import('../pages/masters/members/MemberList')),
    MemberCreate: lazy(() => import('../pages/masters/members/MemberCreate')),
    MemberEdit: lazy(() => import('../pages/masters/members/MemberEdit')),

    SaleCancellationList: lazy(() => import('../pages/salesCancellation/SaleCancellationList')),
    SaleCancellationView: lazy(() => import('../pages/salesCancellation/SaleCancellationView')),

    PurchaseCancellationList: lazy(() => import('../pages/purchaseCancellation/PurchaseCancellationList')),
    PurchaseCancellationView: lazy(() => import('../pages/purchaseCancellation/PurchaseCancellationView')),

    LcReportCreate: lazy(() => import('../pages/lcReport/LcReportCreate')),
    LcReportList: lazy(() => import('../pages/lcReport/LcReportList')),
    LcReportEdit: lazy(() => import('../pages/lcReport/LcReportEdit')),

    PurchaseReportList: lazy(() => import('../pages/reports/purchaseReportList/PurchaseReportList')),

    SalesReportList: lazy(() => import('../pages/reports/salesReportList/SalesReportList')),

    BillOfExchangeList:lazy(()=>import('../pages/masters/billOfExchange/BillOfExchangeList')),
    
        InvoiceRequirements:lazy(()=>import('../pages/masters/invoiceRequirements/InvoiceRequirements')),
    
        BillOfLanding:lazy(()=>import('../pages/masters/billOfLanding/BillOfLanding')),
    
        PackingList:lazy(()=>import('../pages/masters/packingList/PackingList')),
    
        CertificateOrigin:lazy(()=>import('../pages/masters/certificateOrigin/CertificateOrigin')),
    
        BeneficiaryCertificate:lazy(()=>import('../pages/masters/beneficiaryCertificate/BeneficiaryCertificate')),
    
        OtherDocuments:lazy(()=>import('../pages/masters/otherDocuments/OtherDocuments')),
    
        InstructionToPay:lazy(()=>import('../pages/masters/instructionToPay/InstructionToPay')),
    
        AdditionalConditions:lazy(()=>import('../pages/masters/additionalConditions/AdditionalConditions')),
    
        InsuranceList:lazy(()=>import('../pages/masters/insuranceList/InsuranceList')),

        ContainerPlanning:lazy(()=>import('../pages/container/ContainerPlan'))
    
        // ReportList:lazy(()=>import('../pages/reports/ReportList'))



};

const routes = [
    { path: '/', component: 'Login', layout: NoAuthTemplate },
    { path: '/login', component: 'Login', layout: NoAuthTemplate },

    { path: '/sales', component: 'SalesList', layout: AuthTemplate },
    { path: '/sales/:id', component: 'SalesEdit', layout: AuthTemplate },
    { path: '/sales/create', component: 'SalesCreate', layout: AuthTemplate },

    { path: '/order-cancel', component: 'OrderCancelList', layout: AuthTemplate },
    { path: '/order-cancel-create', component: 'OrderCancellation', layout: AuthTemplate },

    { path: '/purchase-order/create', component: 'PurchaseOrderCreate', layout: AuthTemplate },
    { path: '/purchase-order', component: 'PurchaseOrderList', layout: AuthTemplate },
    { path: '/purchase-order/:id', component: 'PurchaseOrderEdit', layout: AuthTemplate },

    { path: '/sales-contract', component: 'SalesContractList', layout: AuthTemplate },
    { path: '/sales-contract/:id', component: 'SalesContractView', layout: AuthTemplate },

    { path: '/products', component: 'ProductList', layout: AuthTemplate },
    { path: '/products/create', component: 'ProductCreate', layout: AuthTemplate },
    { path: '/products/:id', component: 'ProductEdit', layout: AuthTemplate },

    { path: '/companies', component: 'CompanyList', layout: AuthTemplate },
    { path: '/companies/create', component: 'CompanyCreate', layout: AuthTemplate },
    { path: '/companies/:id', component: 'CompanyEdit', layout: AuthTemplate },

    { path: '/port-discharge', component: 'PortDischargeList', layout: AuthTemplate },

    { path: '/uom', component: 'UomList', layout: AuthTemplate },

    { path: '/payment-terms', component: 'PaymentTermsList', layout: AuthTemplate },

    { path: '/shipment-terms', component: 'ShipmentTermsList', layout: AuthTemplate },

    { path: '/currency', component: 'CurrencyList', layout: AuthTemplate },

    { path: '/port-shipment', component: 'PortShipmentList', layout: AuthTemplate },

    { path: '/uom-category', component: 'UomCategoryList', layout: AuthTemplate },

    { path: '/bank', component: 'MasterBankList', layout: AuthTemplate },

    { path: '/shroff-bank', component: 'BankList', layout: AuthTemplate },
    { path: '/shroff-bank/create', component: 'AddBank', layout: AuthTemplate },
    { path: '/shroff-bank/:id', component: 'EditBank', layout: AuthTemplate },

    { path: '/members', component: 'MemberList', layout: AuthTemplate },
    { path: '/members/create', component: 'MemberCreate', layout: AuthTemplate },
    { path: '/members/:id', component: 'MemberEdit', layout: AuthTemplate },

    { path: '/sales-cancellation', component: 'SaleCancellationList', layout: AuthTemplate },
    { path: '/sales-cancellation/:id', component: 'SaleCancellationView', layout: AuthTemplate },

    { path: '/purchase-cancellation', component: 'PurchaseCancellationList', layout: AuthTemplate },
    { path: '/purchase-cancellation/:id', component: 'PurchaseCancellationView', layout: AuthTemplate },

    { path: '/lc-report/create', component: 'LcReportCreate', layout: AuthTemplate },
    { path: '/lc-report', component: 'LcReportList', layout: AuthTemplate },
    { path: '/lc-report/:id', component: 'LcReportEdit', layout: AuthTemplate },

    { path: '/purchase-reports', component: 'PurchaseReportList', layout: AuthTemplate },
    { path: '/sales-reports', component: 'SalesReportList', layout: AuthTemplate },

    { path: '/container-plan', component: 'ContainerPlanning', layout: AuthTemplate },


    // 

    { path: '/billOfExchange', component: 'BillOfExchangeList', layout: AuthTemplate },
        { path: '/invoice-requirements', component: 'InvoiceRequirements', layout: AuthTemplate },
        { path: '/bill-of-landing', component: 'BillOfLanding', layout: AuthTemplate },
        { path: '/packing-list', component: 'PackingList', layout: AuthTemplate },
        { path: '/certificate-origin', component: 'CertificateOrigin', layout: AuthTemplate },
        { path: '/beneficiary-certificate', component: 'BeneficiaryCertificate', layout: AuthTemplate },
        { path: '/other-documents', component: 'OtherDocuments', layout: AuthTemplate },
        { path: '/instruction-to-pay', component: 'InstructionToPay', layout: AuthTemplate },
        { path: '/additional-conditions', component: 'AdditionalConditions', layout: AuthTemplate },
        { path: '/insurance-list', component: 'InsuranceList', layout: AuthTemplate },
];


const RouteList = () => (
    <Suspense fallback={<Loader />}>
        <Routes>
            {routes.map(({ path, component, layout: Layout }, index) => {
                const Component = pages[component];
                return <Route key={index} path={path} element={<Layout><Component /></Layout>} />;
            })}
            <Route path="*" element={<NoAuthTemplate><pages.Login /></NoAuthTemplate>} />
        </Routes>
    </Suspense>
);

export default RouteList;
