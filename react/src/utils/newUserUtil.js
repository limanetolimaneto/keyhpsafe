

export function newUserUtil( selectedRegion, setNotification, {newUser}){
    if(newUser.name === ''){
        setNotification({
            frame:true,
            title:'Error validating name field',
            message:'The name field is required.' 
        })
        return false;
    }
    if(newUser.email === ''){
        setNotification({
            frame:true,
            title:'Error validating name email',
            message:'The email field is required.' 
        })
        return false;
    }
    if( selectedRegion == '0' ||  selectedRegion==0){
        setNotification({
            frame:true,
            title:'Error validating default region field',
            message:'Please select a valid default region.' 
        })
        return false;
    }
   return true;
}