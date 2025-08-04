

export function unlock(userObject, macro, areaKey){
    const data = JSON.parse(userObject.level.access)
    const key = data[macro].permissions[areaKey]
    return key;
}