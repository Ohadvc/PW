// FF designed to help the automation runs.
let enabling_feature_flags = [
  // prevents wizard from popping during test runs
  'hide_register_wizard',
  // prevents the success-of-first-payment dialog from popping
  'hide_payment_success_message',
  // prevents the success-of-first-event dialog from popping
  'hide_first_event_success_message',
  // hides clients page empty state
  'hide_empty_state',
  // enables creating all the different staff members (permission-wise)
  'staff_role_permissions',
  // enables customizing pdf templates
  'pdf_customization',
  // adds the ability for partners to block tips in the client portal
  'cp_collect_tips',
  // uses mock AI models in aiplatform
  'mock_aiplatform',
];

// FF that increase automation performance
let automation_performance_feature_flags = [
  // Improves login performance
  'disable_scripts',
  // decreases toasts display time
  'short_toast',
];

// temporary feature_flags - should be added during a new feature's rollout (and removed when completed)
let gradual_rollout_feature_flags = [
  //  POV todo - remove after pov ff open for all vcita users
  'redirect_to_pov',
  'new_availability_exception',
  'client_offline_estimate_deposit',
  'new_layout_pov',
  'multi_staff_blocked_times',
  'client_activities_notification_settings',
  'arrival_window',
  'tips_via_free_checkout',
  'follow_up_tip',
  'scheduled_payments',
  'side_pane',
  'bo_follow_up_tip',
  'cof_invite',
  'new_layout_pov_desktop',
  'ad_hoc_sale_bo',
  'bo_charge_custom_item_ux',
  'new_crm_page',
  'crm_views',
  'beta_new_crm',
  'crm_bulk_actions',
  'show_views_counters',
  'bizai_chat_enabled', // This is not a gradual rollout FF, but it's a temporary FF that should be removed after the following ticket is completed: https://myvcita.atlassian.net/browse/AUTO-1177
  'bizai_content_generator_enabled',
  'multi_appointment_booking',
  'partial_refund',
];

let scenarioContext = {
};

function setScenarioContextDefaults(globalContext) {

  scenarioContext.auto_account_template = {
    email: 'qa_auto+[seq]@vmeetme.com',
    name: 'Automation test business',
    password: '123456',
    package: 'Platinum',
  };

  scenarioContext.pages = [];
  scenarioContext.auto_account = null;
  scenarioContext.accounts = {};
  scenarioContext.directories = [];
  scenarioContext.staffs = [];
  scenarioContext.clients = [];
  scenarioContext.services = [];
  scenarioContext.bookings = [];
  scenarioContext.timzonesOffset = null;
  scenarioContext.invoices = {};
  scenarioContext.products = [];
  scenarioContext.payments = {};
  scenarioContext.downloads = [];
  scenarioContext.apps = [];
  scenarioContext.purchasables = [];
  scenarioContext.notifications = [];
  scenarioContext.feature_flags = [];
  scenarioContext.operator_token = null;
  scenarioContext.identities = [];

  scenarioContext.account_feature_flags = [...enabling_feature_flags, ...automation_performance_feature_flags, ...gradual_rollout_feature_flags];
  scenarioContext.denied_feature_flags = [];

  scenarioContext.screenshots = [];

  scenarioContext.directory = globalContext.default_directory;
  scenarioContext.resources_path = globalContext.resources_path;
  scenarioContext.operation_timeout = globalContext.operation_timeout;
}


exports.setScenarioContextDefaults = setScenarioContextDefaults;
exports.scenarioContext = scenarioContext;
exports.automation_performance_feature_flags = automation_performance_feature_flags;
exports.gradual_rollout_feature_flags = gradual_rollout_feature_flags;