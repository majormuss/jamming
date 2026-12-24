export default function Track(props){
function handleAdd(event) {
    props.addButton(props.track)
}
function handleRemove(even){
    props.removeButton(props.track)
}
    return (<>
            
<li>{props.track.trackName} {props.track.artist} {props.track.album} { props.isRemoval?
 <button onClick={handleRemove}>-</button>: <button onClick={handleAdd}>+</button>}</li>


            
            </>)
}