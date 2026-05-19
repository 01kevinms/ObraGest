
  
export function generateSKU(name:string,variant:string,category:string){
const normalize = (text:string,length:number)=>(
    text.toUpperCase().replace(/[^A-Z0-9]/g, "").substring(0,length)
)
const nameCode = normalize(name,3)
const variantCode = normalize(variant,3)
const categoryCode = normalize(category,3)


return `${nameCode}-${variantCode}-${categoryCode}`
}