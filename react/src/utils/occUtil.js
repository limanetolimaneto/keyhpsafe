
function isValidDate(val) {
    // VALIDA STRING VAZIA
        if (val.trim() === "") {return 'The date field is required. Please provide a date.';}
    // VALIDA FORMATO VALIDO 
        const date = new Date(val);
        if(isNaN(date.getTime())){return 'Please provide a valid date';}
    // VALIDA DATA LIMITE
        const year = date.getFullYear();
        if (year < 1900 || year > new Date().getFullYear()) return 'Please provide a date within the allowed range set by the system.';
    return 'date';
}

function isValidTime(val) {
  if (val.trim() === "") return 'The time field is required. Please provide a time.';
  // Expressão regular para validar formato 24h HH:mm
  const timeRegex = /^([01]?\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
  if(!timeRegex.test(val)){
    return 'Please provide a valid time.';
  }
  return 'time';
}

function isValidInput(val,name){
    if(val.trim() == ''){
        return `The ${name} field is required.`;
    }
    return name;
}

export function occUtil(obj,setNotification){
    if(isValidDate(obj.date)!=='date'){
        setNotification({
            frame:true,
            title: 'IMPORTANT!',
            message: isValidDate(obj.date),
        });
        return false;
    }
    if(isValidTime(obj.time)!=='time'){
        setNotification({
            frame:true,
            title: 'IMPORTANT!',
            message: isValidTime(obj.time),
        });
        return false;
    }
    if(isValidInput(obj.location,'location')!=='location'){
        setNotification({
            frame:true,
            title: 'IMPORTANT!',
            message: isValidInput(obj.location,'location'),
        });
        return false;
    }
    if(isValidInput(obj.description,'description')!=='description'){
        setNotification({
            frame:true,
            title: 'IMPORTANT!',
            message: isValidInput(obj.description,'description'),
        });
        return false;
    }
    if(isValidInput(obj.category,'category')!=='category'){
        setNotification({
            frame:true,
            title: 'IMPORTANT!',
            message: isValidInput(obj.category, 'category'),
        });
        return false;
    }
    if(isValidInput(obj.incident,'incident')!=='incident'){
        setNotification({
            frame:true,
            title: 'IMPORTANT!',
            message: isValidInput(obj.incident, 'incident'),
        });
        return false;
    }

    return true;
}





