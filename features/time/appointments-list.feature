Feature: Appointments list

  Background:


#    And user creates new client via API
#      | first_name | last_name | email                  |
#      | first      | last      | test+[seq]@vmeetme.com |
#
#    And user creates new service via API
#      | service_name |
#      | service      |



  Scenario: export appointments list - with no changes
    Given user create account and login to "appointments list" page via API

    When user exports appointments list
    Then "Bookings" downloaded