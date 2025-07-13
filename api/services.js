const api = require('./api');
const staff = require('../api/staffs');
const {scenarioContext} = require('../runtime/context');


async function get_categories(pivot_uid) {
    return (await api.account_api({
        method: 'get',
        path: `/platform/v1/categories?business_id=${pivot_uid}`
    }));
}

async function create_service({service_name = "APIServiceName", service_type = "appointment", payment_setting, price, location_type, location_info = "TLV", max_attendance = 2, duration, taxes}, business_taxes = []) {
    const res = await get_categories(scenarioContext.auto_account.pivot_uid);
    const categories = res["data"]["categories"];
    const last_category_UID = categories[categories.length - 1].id;
    const charge_type = _setPaymentType(payment_setting);
    const interaction_type = _setLocationType(location_type);
    const service_duration = Number(duration) || 60;
    let staffs = await staff.get_staffs(scenarioContext.auto_account.pivot_uid);
    let tax_uids = taxes?.split(", ").map(tax_name => business_taxes[tax_name].id) || [];

    return (await api.account_api({
        method: 'post',
        path: '/v2/settings/services',
        data: {
            category: {uid: last_category_UID},
            staff_data: [{
                uid: staffs[0].id,
                enabled: true
            }],
            name: service_name,
            service_type: service_type,
            currency: "USD",
            duration: service_duration,
            interaction_type: interaction_type,
            meeting_interaction_details: location_info,
            charge_type: charge_type,
            price: price,
            display: "true",
            max_attendance: max_attendance,
            tax_uids: tax_uids
        }
    }));
}

function _setPaymentType(payment_setting) {
    switch (payment_setting) {
        case
        'require to pay':
            return 'paid_force';
        case
        'suggest to pay':
            return 'paid';
        case
        'display a fee':
            return 'paid_non_secured';
        case
        'display free':
            return 'free';
        case
        'display for a fee':
            return 'discuss';
        default:
            // default-  "dont display"
            return 'free';
    }
}

function _setLocationType(location_type) {
    switch (location_type) {
        case
        'f2f_business_address':
            return 'default_business_location';
        case
        'business_phone':
            return 'business_phone';
        case
        'f2f_client':
            return 'client_location';
        case
        'client_phone':
            return 'client_phone';
        default:
            // default - f2f_other
            return 'business_location';
    }
}


exports.create_service = create_service;
