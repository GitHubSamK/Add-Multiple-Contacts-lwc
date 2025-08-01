import { LightningElement, track, wire, api} from 'lwc';
import { getPicklistValues } from 'lightning/uiObjectInfoApi';
import { getObjectInfo } from 'lightning/uiObjectInfoApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import {CloseActionScreenEvent} from 'lightning/actions';

import CONTACT_OBJECT from '@salesforce/schema/Contact';
import GENDER_IDENTITY_FIELD from '@salesforce/schema/Contact.GenderIdentity';
import saveMultipleContacts from '@salesforce/apex/addMultipleContactsController.saveMultipleContacts';

export default class AddMultipleContacts extends LightningElement {

    @api recordId;
    @track contacts =[];
    isLoading = false;

    @wire(getObjectInfo, { objectApiName: CONTACT_OBJECT })
    contactObjectInfo;
    @wire(getPicklistValues, { recordTypeId: '$contactObjectInfo.data.defaultRecordTypeId', fieldApiName: GENDER_IDENTITY_FIELD })
    genderPicklistValues;

    get genderOptions(){
        return this.genderPicklistValues?.data?.values || [];
    }

    connectedCallback() {
        this.addNewClickHandler();
    }

    deleteClickHandler(event) {
   if(this.contacts.length == 1) {
        this.showToast('you cannot delete last contact.');
        return;

    }
    let tempId = Number(event.target?.dataset.tempid);
    this.contacts = this.contacts.filter(contact => contact.tempId !== tempId);
  }

 
  elementChangeHandler(event){
   
    let contactRow = this.contacts.find(contact => contact.tempId === Number(event.target?.dataset.tempid));
    if(contactRow) {
        
        contactRow[event.target.name] = event.target?.value;
    
  }
}
async submitClickHandler(event) { 
const allValid = this.checkControlsValidity();
  if(allValid){
   
    this.isLoading = true;
    this.contacts.forEach(contact => contact.AccountId = this.recordId);
let response = await saveMultipleContacts({ contacts: this.contacts });
    

    if(response.isSuccess) {
      this.showToast('Contacts saved successfuly', 'Success', 'success')
      this.dispatchEvent(new CloseActionScreenEvent());
    }
    
    else {
      this.showToast('Something went wrong while saving contacts - ' + response.message);
}

  this.isLoading = false;
 
}else{

    this.showToast('Please fill all required fields.', 'Error', 'error');

  }
}

checkControlsValidity() {
    let isValid = true;
    let controls = this.template.querySelectorAll('lightning-input, lightning-combobox');
    controls.forEach(field => {
        if(!field.checkValidity()) {
            field.reportValidity();
            isValid = false;
        }
    });

    return isValid;

    }

  showToast(message, title = 'Error', variant = 'error') {
    const event = new ShowToastEvent({
     title,
     message,
      variant,
    });
    this.dispatchEvent(event);
}



    addNewClickHandler(event){
      
     this.contacts.push({
        tempId: Date.now(),
         FirstName: '',
        LastName: '',
        Email: '',
        GenderIdentity: ''
     });
    }
}