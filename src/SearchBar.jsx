import {useState} from 'react';
export default function SearchBar(props){


 const [searchTerm, setSearchTerm] = useState('')
  function handleSearchChange(event) {
    setSearchTerm(event.target.value)
  }

  function searchHandler(event){
    event.preventDefault()
    props.search(searchTerm)
  }  
    return (<section className="searchbar">
    <form onSubmit={searchHandler}><input type="text" value={searchTerm} onChange={handleSearchChange} placeholder="Search for a song" />
      <button className="searchButton">Search</button> </form>
    
    </section>)
}