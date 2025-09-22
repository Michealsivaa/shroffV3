import * as yup from "yup";

let fieldRequired = 'Field is required';
const nullableNumber = () => yup.number().nullable();
const nullableString = () => yup.string().nullable();
const idArraySchema = () =>
    yup.array().of(yup.number()).nullable()

export default {
    login: yup.object({
        login: yup.string().required(fieldRequired),
        password: yup.string().required(fieldRequired),
        db: yup.string().required(fieldRequired),
        accounting_year: yup.string().required(fieldRequired),
        company_id: yup.number().required(fieldRequired),
    }),
    sales: yup.object({
        buyer_id: yup.number().required(fieldRequired),
        currency_id: yup.number().required(fieldRequired),
        packing_id: yup.number().required(fieldRequired),
        bank_id: yup.number().required(fieldRequired),
        partialshipment: yup.string().required(fieldRequired),
        payment_term_id: yup.string().required(fieldRequired),
        shipment_date: yup.array().required(fieldRequired),
        //confirm_date: yup.string().required(fieldRequired),
        order_lines: yup.array()
            .of(
                yup.object().shape({
                    product_id: yup.number().required(fieldRequired),
                    product_date: yup.string().required(fieldRequired),
                    quantity: yup.number().min(1, 'Quantity must be at least 1').required(fieldRequired),
                    price_unit: yup.number().min(1, 'Unit Price must be at least 1').required(fieldRequired),
                    container_qty: yup.number().moreThan(0, "Container quantity must be greater than 0").required(fieldRequired),
                    product_uom_id: yup.string().required(fieldRequired),
                    container_qty_uom_id: yup.number().required(fieldRequired),
                    tolerance_val: yup.number().min(1, 'Tolerance must be at least 1').required(fieldRequired)
                })
            )
            .min(1, 'At least one order line is required')
            .required(fieldRequired),
        agents: yup.array()
            .of(
                yup.object().shape({
                    agent_id: yup.number().nullable(),
                    agent_com: yup.number().nullable(),
                    agent_type: yup.string().nullable()
                })
            )
    }),
    order_cancel: yup.object({
        buyer_id: yup.number().required(fieldRequired),
        //supplier_id:yup.number().required(fieldRequired),
        sale_order_id: yup.number().required(fieldRequired)
    }),
    order_cancel_filter: yup.object({
        buyer_id: yup.number(),
        supplier_id: yup.number(),
        created_date: yup.array()
    }),
    po_filter: yup.object({
        created_date: yup.array()
    }),
    purchase_order: yup.object({
        partner_id: yup.number().required(fieldRequired),
        currency_id: yup.number().required(fieldRequired),
        packing_id: yup.number().required(fieldRequired),
        //date_order: yup.string().required(fieldRequired),
        //exp_arrival: yup.string().required(fieldRequired),
        bank_id: yup.number().required(fieldRequired),
        vendor_bank: yup.number().required(fieldRequired),
        payment_term_id: yup.number().nullable(),
        partner_ref: yup.string().nullable(),
        order_lines: yup.array()
            .of(
                yup.object().shape({
                    product_id: yup.number().required(fieldRequired),
                    taxes_id: yup.number().required(fieldRequired),
                    product_date: yup.string().required(fieldRequired),
                    // sale_order_line_id: yup.array()
                    //     .of(yup.number().required())
                    //     .min(1, 'At least one Sales ID is required')
                    //     .required(fieldRequired),
                    quantity: yup.number().min(1, 'Quantity must be at least 1').required(fieldRequired),
                    price_unit: yup.number().min(1, 'Unit Price must be at least 1').required(fieldRequired),
                    container_qty: yup.number().moreThan(0, "Container quantity must be greater than 0").required(fieldRequired),
                    product_uom_id: yup.string().required(fieldRequired),
                    container_qty_uom_id: yup.number().required(fieldRequired),
                    //tolerance_val: yup.number().min(1, 'Tolerance must be at least 1').required(fieldRequired)
                })
            )
            .min(1, 'At least one order line is required')
            .required(fieldRequired),
        agents: yup.array()
            .of(
                yup.object().shape({
                    agent_id: yup.number().nullable(),
                    agent_com: yup.number().nullable(),
                    agent_type: yup.string().nullable()
                })
            )
    }),
    sales_contract_filter: yup.object({
        buyer_id: yup.number().nullable(),
        sale_order_id: yup.number().nullable(),
        created_date: yup.array().of(yup.date().required()).required(fieldRequired)
    }),
    sales_filter: yup.object({
        product_id: yup.number().required(fieldRequired),
    }),
    bank_details: yup.object().shape({
        name: yup.string().required(fieldRequired),
        bank_id: yup.number().required(fieldRequired),
        ifsc_code: yup.string()
            .required(fieldRequired),
        acc_num: yup.string()
            .required(fieldRequired),
        street: yup.string(),
        street1: yup.string(),
        city: yup.string().required(fieldRequired),
        state: yup.string().required(fieldRequired),
        country: yup.string().required(fieldRequired),
        zip: yup.string().min(6).max(6).required(fieldRequired),
    }),
    masterform: yup.object().shape({
        name: yup.string().required(fieldRequired),
        isCode: yup.boolean().default(false),
        code: yup
            .string()
            .when("isCode", {
                is: true,
                then: (schema) => schema.required(fieldRequired),
                otherwise: (schema) => schema.notRequired(),
            })
    }),
    company_form: yup.object().shape({
        name: yup.string().required(fieldRequired),
        prefix: yup.string().required(fieldRequired),
        email: yup.string().email("Invalid email").required(fieldRequired),
        phone: yup.string(),
        mobile: yup.string().required(fieldRequired),
        website: yup.string().url("Invalid URL").nullable(),
        street: yup.string(),
        street2: yup.string(),
        city: yup.string().required(fieldRequired),
        state_id: yup.number().required(fieldRequired),
        zip: yup.string().min(6).max(6).required(fieldRequired),
        country_id: yup.number().required(fieldRequired),
    }),
    member_form: yup.object().shape({
        name: yup.string().required(fieldRequired),
        email: yup.string().email("Invalid email").required(fieldRequired),
        phone: yup.string(),
        mobile: yup.string().required(fieldRequired),
        street: yup.string(),
        street2: yup.string(),
        city: yup.string().required(fieldRequired),
        state_id: yup.number().required(fieldRequired),
        zip: yup.string().min(6).max(6).required(fieldRequired),
        country_id: yup.number().required(fieldRequired),
        gst_treatment: yup.string().required(fieldRequired),
        vat: yup.string().required(fieldRequired),
        vat_tax: yup.number().required(fieldRequired),
        contact_type_supplier: yup.boolean().required(fieldRequired),
        contact_type_buyer: yup.boolean().required(fieldRequired),
        contact_type_agent: yup.boolean().required(fieldRequired),
    }),
    product_form: yup.object().shape({
        name: yup.string().required(fieldRequired),
        short_name: yup.string().required(fieldRequired),
        default_code: yup.string().required(fieldRequired),
        prdt_type: yup.string().required(fieldRequired),
        categ_id: yup.number().required(fieldRequired),
        list_price: yup.string().required(fieldRequired),
        standard_price: yup.string().required(fieldRequired),
        uom_id: yup.number().required(fieldRequired),
    }),

    lc_report_form: yup.object().shape({

        sale_id: yup.number().required(fieldRequired),
        name: yup.string().required(fieldRequired),
        company_id: yup.number().required(fieldRequired),
        applicant_bank_id: yup.number().required(fieldRequired),
        applicant_id: yup.number().required(fieldRequired),
        beneficiary_id: yup.number().required(fieldRequired),
        drawee_id: yup.number().required(fieldRequired),


        document_form: nullableString(),
        document_credit_number: nullableString(),
        date_of_issue_date: nullableString(),
        applicable_rule: nullableString(),
        date_expiry_date: nullableString(),
        place_expiry_date: nullableString(),
        currency_ans: nullableNumber(),
        amount_ans: nullableNumber(),
        percentage_one: nullableNumber(),
        percentage_two: nullableNumber(),
        at_sight: nullableNumber(),
        at_sight_date: nullableString(),
        at_sight_bill: nullableString(),
        partial_selection: nullableString(),
        transhipment_selection: nullableString(),
        loading_name: nullableString(),
        discharge_name: nullableString(),
        latest_date: yup.array().required(fieldRequired),
        description_of_goods: nullableString(),
        charges_selection: nullableString(),
        period_presentation_day: nullableNumber(),

        description_ids: yup.array().of(
            yup.object().shape({
                product_id: nullableNumber(),
                details: nullableString(),
                product_uom_qty: nullableNumber(),
                price_unit: nullableNumber(),
                price_subtotal: nullableNumber(),
                packing: nullableString(),
            })
        ),
        dynamic_conditions: yup.array().of(
            yup.object().shape({
                title: nullableString(),
                original: nullableNumber(),
                copy: nullableNumber(),
                header: nullableString(),
                footer: nullableString(),
                checklist_items: yup.array().of(yup.object().shape({
      title: nullableString(),
      description: nullableString(),
    })
  )
  .nullable(),
            })
        ),

        bill_of_exchange: idArraySchema(),
        doc_bill_exchange: yup.boolean().nullable(),
        doc_bill_copy: nullableNumber(),
        doc_bill_original: nullableNumber(),
        doc_bill_code: nullableString(),
        doc_bill_foot_code: nullableString(),

        invoice_requirements_ids: idArraySchema(),
        doc_inv_require: yup.boolean().nullable(),
        doc_inv_copy: nullableNumber(),
        doc_inv_original: nullableNumber(),
        doc_inv_code: nullableString(),
        doc_inv_foot_code: nullableString(),

        bill_of_landing_ids: idArraySchema(),
        doc_bill_landing: yup.boolean().nullable(),
        doc_bill_landing_copy: nullableNumber(),
        doc_bill_landing_original: nullableNumber(),
        doc_bill_landing_code: nullableString(),
        doc_bill_landing_foot_code: nullableString(),

        consignee_id: nullableNumber(),
        notify_partner_1_id: nullableNumber(),
        notify_partner_2_id: nullableNumber(),

        packing_list_ids: idArraySchema(),
        doc_packing_list: yup.boolean().nullable(),
        doc_packing_list_copy: nullableNumber(),
        doc_packing_list_original: nullableNumber(),
        doc_packing_list_code: nullableString(),
        doc_packing_list_foot_code: nullableString(),

        insurance_ids: idArraySchema(),
        doc_insurance: yup.boolean().nullable(),
        doc_insurance_copy: nullableNumber(),
        doc_insurance_original: nullableNumber(),
        doc_insurance_code: nullableString(),
        doc_insurance_foot_code: nullableString(),

        certificate_origin_ids: idArraySchema(),
        doc_certificate_origin: yup.boolean().nullable(),
        doc_certificate_origin_copy: nullableNumber(),
        doc_certificate_origin_original: nullableNumber(),
        doc_certificate_origin_code: nullableString(),
        doc_certificate_origin_foot_code: nullableString(),

        beneficiary_ids: idArraySchema(),
        doc_beneficiary_certif: yup.boolean().nullable(),
        doc_beneficiary_certif_copy: nullableNumber(),
        doc_beneficiary_certif_original: nullableNumber(),
        doc_beneficiary_certif_code: nullableString(),
        doc_beneficiary_certif_foot_code: nullableString(),

        other_doc_ids: idArraySchema(),
        doc_other_document: yup.boolean().nullable(),
        doc_other_document_copy: nullableNumber(),
        doc_other_document_original: nullableNumber(),
        doc_other_document_code: nullableString(),
        doc_other_document_foot_code: nullableString(),

        doc_instr_to_pay: yup.boolean(),
        charges_code: nullableString(),

        additional_ids: idArraySchema(),

    })
};