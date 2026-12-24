import Tracklist from './Tracklist';

export default function Playlist(props){
    function nameHandler(event){
        props.updatePlaylistName(event.target.value)
    }

    function saveHandler(){
        props.saveButton()
    }


    return(<section className="playlist">
    
    <input className="playlistInput" onChange={nameHandler} value={props.playlistName} placeholder="Enter a playlist name"/>
    <Tracklist tracks={props.playlistTracks} isRemoval={true} removeButton={props.removeButton} />
    <button onClick={saveHandler} className="saveButton">{props.isSaving? 'Saving':'Save to Spotify'}</button>
    
    
    </section>)
}