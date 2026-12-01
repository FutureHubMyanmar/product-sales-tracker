const fetchApi=(url,options={})=>fetch(url,{...options,credentials:'include'});
export default fetchApi;
