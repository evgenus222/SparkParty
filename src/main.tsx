import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

class AppErrorBoundary extends Component<{children:ReactNode},{hasError:boolean}> {
  state={hasError:false};
  static getDerivedStateFromError(){return {hasError:true};}
  componentDidCatch(error:Error,info:ErrorInfo){console.error('SparkParty render error:',error,info.componentStack);}
  render(){
    if(this.state.hasError)return <main className="page-shell app-screen"><section className="game-card"><h1 className="screen-title">Упс, что-то пошло не так.</h1><p className="drawing-help">Экран игры столкнулся с ошибкой. Перезагрузите страницу. Если ошибка повторится, отправьте скриншот этого экрана.</p><button className="primary-button full-button" onClick={()=>window.location.reload()}>Перезагрузить игру</button></section></main>;
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary><App /></AppErrorBoundary>
  </React.StrictMode>,
);
