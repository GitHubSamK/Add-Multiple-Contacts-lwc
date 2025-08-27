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
    allSelected = false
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

     toggleContactSelection(event) {
        const tempId = Number(event.target.dataset.tempid);
        const contact = this.contacts.find(c => c.tempId === tempId);
        if (contact) {
            contact.selected = event.target.checked;
        }
        this.allSelected = this.contacts.length > 0 && this.contacts.every(c => c.selected);
    }
 toggleSelectAll(event) {
        const checked = event.target.checked;
        this.contacts.forEach(c => c.selected = checked);
        this.allSelected = checked;
    }

   
    deleteSelectedContacts() {
        const selectedCount = this.contacts.filter(c => c.selected).length;
        if (this.contacts.length === 1 || selectedCount === 0) {
            this.showToast('Please select at least one contact to delete (cannot delete last contact).');
            return;
        }
        if (this.contacts.length - selectedCount < 1) {
            this.showToast('You cannot delete all contacts. At least one contact must remain.');
            return;
        }
        this.contacts = this.contacts.filter(c => !c.selected);
        this.allSelected = false;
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
        GenderIdentity: '',
        selected: false
     });
    }
}