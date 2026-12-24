
import Tracklist from './Tracklist';

export default function SearchResults(props){

return (<section className="results">
<h2>Search Results</h2>
<Tracklist tracks={props.filteredSR} addButton={props.addButton}/>

        </section>)
}