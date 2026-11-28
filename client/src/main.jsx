import {Component} from 'react';import {createRoot} from 'react-dom/client';import App from './App.jsx';import './styles.css';
class EB extends Component{state={e:null};static getDerivedStateFromError(e){return{e}}render(){return this.state.e?<div style={{padding:24,font:'14px system-ui'}}><h3>Something went wrong</h3><pre style={{whiteSpace:'pre-wrap'}}>{String(this.state.e)}</pre><button onClick={()=>location.reload()}>Reload</button></div>:this.props.children}}
createRoot(document.getElementById('root')).render(<EB><App/></EB>);
