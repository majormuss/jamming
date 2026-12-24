import Track from './Track';

export default function Tracklist(props){
    return(<>
            <ul>{props.tracks.map((track)=>(
            <Track key={track.id} track={track} isRemoval={props.isRemoval} addButton={props.addButton} removeButton={props.removeButton}/>
          
            ))}
            
            </ul>
    
            </>)

}