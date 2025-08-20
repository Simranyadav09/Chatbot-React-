import { useState,useEffect, useRef } from 'react';
import Chatbot_logo from '../assests/chatbot_logo.avif';
import './Chatbotstyle.css'

function Chatbot() {
  
  const [text,settext]=useState('');
  const [chatHistory,setchatHistory]=useState([]);
  const scroll=useRef(null);

  async function handler(){
    
    const UserMessage={Sender:'user',Text:text};
    const BotMessage={Sender:'bot',Text:'Bot is responding...'};
    setchatHistory([...chatHistory,UserMessage,BotMessage])

    const url=process.env.REACT_APP_GEMINI_API_URL;
    const apiKey=process.env.REACT_APP_GEMINI_API_KEY;

     try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey,
        },

        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:text,
                },
              ],
            },
          ],
        }),
      });

      const data = await res.json();

      const BotMessage={Sender:'bot',Text:data.candidates[0].content.parts[0].text};
      
      setchatHistory(prev => {
      const updated = [...prev];
      updated[updated.length - 1] = BotMessage;
      return updated;
    });

    }
     catch (error) {
     console.error(error);
    }

    settext('')
  }

  function clearButton(){
    localStorage.removeItem("chatHistory");
    setchatHistory([]);
  }

useEffect(() => {
    const savedChatHistory = localStorage.getItem("chatHistory");
    if (savedChatHistory) {
        setchatHistory(JSON.parse(savedChatHistory));
    }
}, []);

useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
}, [chatHistory]);


useEffect(()=>{
scroll.current?.scrollIntoView({ behavior: "smooth" });
},[chatHistory])

  return (
    <div className="container">

        <div className="header">
         <img src={Chatbot_logo} alt=""  className='logo'/>
         <h2> Welcome to Study Chatbot!</h2>
        </div>

        <div className='chat-area'>
          <div className="chat-area">
        {chatHistory.map((msg, index) => (
        <div
      key={index}
      className={`message ${msg.Sender === 'user' ? 'user-message' : 'bot-message'}`}
    >
      {msg.Text}
      
    </div>
  ))}
  
  <div ref={scroll}></div>
</div>

        </div>

        <div className='footer'>
            <textarea type="text" placeholder='Ask anything' onChange={(e)=>{settext(e.target.value)}} value={text}/>
            <button onClick={handler}>Search</button>
            <button onClick={clearButton}>Clear</button>
        </div>

    </div>
  );
}

export default Chatbot;