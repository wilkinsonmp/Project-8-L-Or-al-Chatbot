/* DOM elements */
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatWindow = document.getElementById("chatWindow");

// Set initial greeting
chatWindow.textContent = "👋 Hello! I am your L’Oréal Smart Product Advisor. How can I help you today?";

/* Handle form submit */
chatForm.addEventListener("submit", async (e) => {
  // 1. Prevent the page from refreshing
  e.preventDefault();

  // 2. Capture the user's input and clear the box
  const userText = userInput.value;
  userInput.value = "";

  // 3. Display the user's message in the chat window
  chatWindow.innerHTML += `<p class="msg user"><strong>You:</strong> ${userText}</p>`;

  // 4. Show a "thinking" message
  const loadingId = `loading-${Date.now()}`;
  chatWindow.innerHTML += `<p id="${loadingId}" class="msg ai"><em>Advisor is thinking...</em></p>`;
  
  // Auto-scroll to the bottom
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    // 5. Send the request to your Cloudflare Worker
    // We use the 'workerUrl' variable defined in secrets.js
    const response = await fetch(workerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // We send the 'messages' array as required by the OpenAI format
        messages: [
          { 
            role: "system", 
            content: "You are the L’Oréal Smart Product Advisor. Only answer questions about L’Oréal products, routines, and beauty recommendations. Politely decline all other topics." 
          },
          { role: "user", content: userText }
        ],
      }),
    });

    // 6. Parse the data coming back from the worker
    const data = await response.json();

    // Remove the "thinking" message
    const loadingElement = document.getElementById(loadingId);
    if (loadingElement) loadingElement.remove();

    // 7. Get the AI message and display it
    // We use data.choices[0].message.content to find the text
    const aiMessage = data.choices[0].message.content;
    chatWindow.innerHTML += `<p class="msg ai"><strong>Advisor:</strong> ${aiMessage}</p>`;

  } catch (error) {
    // If something goes wrong, log it and show an error in the chat
    console.error("Connection Error:", error);
    chatWindow.innerHTML += `<p class="msg ai" style="color: red;">Sorry, I'm having trouble connecting to the advisor.</p>`;
  }

  // Scroll to bottom again
  chatWindow.scrollTop = chatWindow.scrollHeight;
});