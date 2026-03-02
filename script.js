let peer;
let call;
let localStream;
let timerInterval;
let seconds = 0;
let isMuted = false;
let myUsername = "";
let currentRoom = "";

function joinRoom() {
  myUsername = document.getElementById("username").value;
  currentRoom = document.getElementById("roomId").value;

  if (!myUsername || !currentRoom) {
    alert("Enter username and room ID");
    return;
  }

  // Unique peer ID using room + username
  const peerId = currentRoom + "-" + myUsername;

  peer = new Peer(peerId);

  peer.on("open", id => {
    document.getElementById("status").innerText =
      "Status: Joined as " + myUsername;
  });

  peer.on("call", incomingCall => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        localStream = stream;
        incomingCall.answer(stream);
        call = incomingCall;

        document.getElementById("status").innerText =
          "Status: In Call";

        startTimer();

        call.on("stream", remoteStream => {
          const audio = new Audio();
          audio.srcObject = remoteStream;
          audio.play();
        });
      });
  });
}

function startCall() {
  const friendUsername = prompt("Enter Friend Username");

  if (!friendUsername) return;

  const friendPeerId = currentRoom + "-" + friendUsername;

  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      localStream = stream;
      call = peer.call(friendPeerId, stream);

      document.getElementById("status").innerText =
        "Status: Calling " + friendUsername + "...";

      call.on("stream", remoteStream => {
        const audio = new Audio();
        audio.srcObject = remoteStream;
        audio.play();
      });

      startTimer();
    });
}

function toggleMute() {
  if (!localStream) return;

  localStream.getAudioTracks().forEach(track => {
    track.enabled = isMuted;
  });

  isMuted = !isMuted;

  const btn = document.getElementById("muteBtn");
  btn.innerText = isMuted ? "Unmute" : "Mute";
}

function endCall() {
  if (call) call.close();

  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
  }

  clearInterval(timerInterval);
  seconds = 0;
  isMuted = false;

  document.getElementById("timer").innerText = "00:00";
  document.getElementById("status").innerText = "Status: Call Ended";
  document.getElementById("muteBtn").innerText = "Mute";
}

function startTimer() {
  seconds = 0;
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    seconds++;

    let mins = Math.floor(seconds / 60);
    let secs = seconds % 60;

    document.getElementById("timer").innerText =
      (mins < 10 ? "0" : "") + mins + ":" +
      (secs < 10 ? "0" : "") + secs;
  }, 1000);
}