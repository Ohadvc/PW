@gates
@TEAM:Gates
Feature: QR Code Payment

Background:
  Given user creates account with FF
    | point_of_sale, payment_qrcode |
  And user creates new client via API
    | first_name | last_name | email                  |
    | first      | last      | test+[seq]@vmeetme.com |
  And user creates new service via API
    | service_name        | service_type | payment_setting | price |
    | service-pay+[seq]   | appointment  | display a fee   | 100   |
  And user create account and login via API

  Scenario: pay with QR code
    Given user configures mock payment gateway

    When user "grab-link" payment for client "first last" from pos
      | service_items     |
      | service-pay+[seq] |
    And client pays via link on mobile in another tab
#    Then QR code dialog displays payment success
#    And payment page displays
#      | name                                      | amount      | type                 | items              |
#      | Payment for Sale #1 - service-pay+[seq]   | $100.00     | Credit Card (Online) | service-pay+[seq]  |