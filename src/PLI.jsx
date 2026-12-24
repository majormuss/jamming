

export default function PLI(props){
function handleClick(){
    props.selectPlaylist(props.id)
}

    return <>
    <li onClick={handleClick} >{props.name}</li>
          </>
}