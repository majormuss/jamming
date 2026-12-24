import {useState} from 'react';
import PLI from './PLI.jsx'
import {useEffect} from 'react';
import Spotify from './util/spotify.js'

export default function PL(props){

const [playlists, setPlaylists] = useState([]);
useEffect(()=>{
     Spotify.getUserPlaylists().then(
setPlaylists)
    } ,[])

return <><ul>{playlists.map((playlist)=><PLI key={playlist.id} id={playlist.id} 
name={playlist.name} selectPlaylist={props.selectPlaylist}/>)}</ul>

     </>

}
