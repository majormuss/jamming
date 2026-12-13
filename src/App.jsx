import { useState } from 'react'
import './App.css'
import SearchBar from './SearchBar.jsx'
import SearchResults from './SearchResults.jsx'
import Playlist from './Playlist.jsx'

export default function App() {
  const [searchTerm, setSearchTerm] = useState('')
  function handleSearchChange(event) {
    setSearchTerm(event.target.value)
  }

  return (
    <>
      <h1>Welcome to Jammmming</h1>
      <SearchBar/>
      <SearchResults/>
      <Playlist/>
    </>
  )
}


