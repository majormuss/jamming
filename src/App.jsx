import { useState } from 'react'
import Spotify from './util/spotify.js'
import SearchBar from './SearchBar.jsx'
import SearchResults from './SearchResults.jsx'
import Playlist from './Playlist.jsx'
import PL from './PL.jsx'

export default function App() {
 
const [searchResults, setSearchResults] = useState([])
function search(term){
  Spotify.search(term).then(setSearchResults)
}
const [playlistId, setPlaylistId] = useState(null);
const [playlistTracks, setPlaylistTracks]= useState([])

   const [playlistName, setPlaylistName] = useState('')
   
   const [isSaving, setIsSaving] = useState(false)
   
   function updatePlaylistName(name){
    setPlaylistName(name)}
   
   function saveButton(){
    const trackUris = playlistTracks.map(t=>t.uri)
    setIsSaving(true)
    Spotify.savePlaylist(playlistName, trackUris, playlistId).then(() => {
    setIsSaving(false)
    setPlaylistName('')
    setPlaylistTracks([])
    setPlaylistId(null)
     })
   }
function selectPlaylist(id){
  setPlaylistId(id)
  Spotify.getPlaylist(id).then((playlist)=>{
    setPlaylistName(playlist.name)
    setPlaylistTracks(playlist.tracks)
    
  })
}

  function filterSearch(){
    return searchResults.filter((t)=> !playlistTracks.some((pT)=> pT.id === t.id))}
   function addButton(track){
    
    if (!playlistTracks.some(t=>t.id === track.id))
{setPlaylistTracks((prev)=>[...prev, track])}}

   function removeButton(track){
    setPlaylistTracks(prev => prev.filter((t)=> t.id !== track.id ))}
  return (
    <>
      <h1>Welcome to Jammming</h1>
      <SearchBar search={search}/>
      <main>
      <SearchResults searchResults={searchResults} addButton={addButton} filteredSR={filterSearch()}/>

      <Playlist isSaving={isSaving} playlistTracks={playlistTracks} removeButton={removeButton}
       updatePlaylistName={updatePlaylistName} playlistName={playlistName} saveButton={saveButton}/>
       <PL selectPlaylist={selectPlaylist}/>
      </main>
    </>
  )
}


