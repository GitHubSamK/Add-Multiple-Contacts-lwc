public with sharing class addMultipleContactsController {
   

    @AuraEnabled
    public static responseWrapper saveMultipleContacts(List<Contact>contacts){
       responseWrapper response = new responseWrapper();
        try {
            insert contacts;
            response.isSuccess = true;
            response.message = 'Contacts inserted successfully.';
        } catch (Exception e) {
            response.isSuccess = false;
            response.message = e.getMessage();
        }
        return response;
    }


    public class responseWrapper {
        @AuraEnabled
        public Boolean isSuccess { get; set; }
        
        @AuraEnabled
        public String message { get; set; }
}
}