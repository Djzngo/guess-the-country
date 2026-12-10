const API_URL =
  "https://api.restcountries.com/countries/v5?limit=100&region=europe";
const API_KEY = "Bearer rc_live_79b6961d3d694fd19986cb45e54a3983";

let game = {
  country: [],
  currency: [],
  guesses: 0,
  latitude: [],
  longitude: [],
  region: [],
};

let answers = {
  country: "",
  currency: "",
  latitude: "",
  longitude: "",
  region: "",
};

let comparison = {
  country: "",
  currency: "",
  latitude: "",
  longitude: "",
  region: "",
};

// Hides reaction elements on load
$("#reaction > img").hide();

// Start button on click functions
$("#btnStart").on("click", function () {
  startGame();
  $("#loadingStart").show("fast").attr("style", "display: inline-block");
});

// Empties answers object, and select a new country to guess
$("#btnRestart").on("click", function () {
  game.guesses = 0;

  // Empties all data in answer object
  Object.keys(answers).forEach(freshGame);

  function freshGame(item) {
    item = [];
  }

  selectCountry();

  // Resets indicators
  $("#guessCount").text("Guesses: " + game.guesses);
  $("#txtRegion").text("-");
  $("#txtCurrency").text("-");
  $("#txtLatitude").text("-");
  $("#txtLongitude").text("-");
  $("#txtLatitudeDirection").text("-");
  $("#txtLongitudeDirection").text("-");
  // Hides help buttons
  $("#btnRegion").slideUp("slow");
  $("#btnCurrency").slideUp("slow");

  $("#btnRestart").slideUp("slow");
  $("#txtGuess").val("");
  $("#btnSubmit, #txtGuess, #btnNew").prop("disabled", false);
});

//Compares user guess and stored answer.
$("#btnSubmit").on("click", function () {
  let guess = $("#txtGuess").val().toUpperCase();
  let answer = answers.country.toUpperCase();

  // Used to check if txtGuess has integer value within it.
  const regex = /^[A-Za-z ]+$/;

  // checks for empty input in text field
  if (guess === "") {
    alert("Empty input.");
  } else if (regex.test(guess) === false) {
    alert("Integer value has been entered.");
    //Reset text input for UX
    $("#txtGuess").val("");
  }
  //   Test to see if the country entered exist in the game.country array
  else if (game.country.includes(guess.toUpperCase())) {
    compareGuess();

    // Checks users guess against answer
    if (guess === answer) {
      alert(`That's correct! Well done! \nAnswer: ${answers.country}`);

      $("#txtRegion").text(answers.region);
      $("#txtCurrency").text(answers.currency);
      $("#txtLatitude").text(answers.latitude);
      $("#txtLongitude").text(answers.longitude);

      // Slowly fades in tick to show correct answer guessed
      $("#reactionTick").fadeIn("slow", function () {
        $("#reactionTick").fadeOut("slow");
      });

      // Disables input field and submit button, and reveals restart button
      $("#btnRestart").slideDown("slow").attr("style", "display: inline-block");
      $("#btnSubmit, #txtGuess, #btnNew").prop("disabled", true);
    } else {
      game.guesses += 1;
      $("#guessCount").text("Guesses: " + game.guesses);

      // Slowly fades in cross to show user incorrect answer
      $("#reactionWrong").fadeIn("slow", function () {
        $("#reactionWrong").fadeOut("fast");
      });

      //Reset text input for UX
      $("#txtGuess").val("");
    }

    if (game.guesses === 10) {
      $("#btnRegion").slideDown("slow").attr("style", "display: inline-block");

      // Slowly fades in padlock to show user has unlocked hint feature.
      $("#reactionUnlock").fadeIn("slow", function () {
        $("#reactionUnlock").fadeOut("slow");
      });
    } else if (game.guesses === 15) {
      $("#btnCurrency")
        .slideDown("slow")
        .attr("style", "display: inline-block");

      // Slowly fades in padlock to show user has unlocked hint feature.
      $("#reactionUnlock").fadeIn("slow", function () {
        $("#reactionUnlock").fadeOut("slow");
      });
    }
  } else {
    alert("Country is not listed");
    //Reset text input for UX
    $("#txtGuess").val("");
  }
});

// Runs #btnSubmit click event on 'Enter' keypress within input field
$("#txtGuess").on("keypress", function (event) {
  if (event.key === "Enter") {
    $("#btnSubmit").trigger("click");
  }
});

// Reveals the region of the answer when clicked
$("#btnRegion").on("click", function () {
  $("#txtRegion").text(answers.region);
});

// Reveals the currency of the answer when clicked
$("#btnCurrency").on("click", function () {
  $("#txtCurrency").text(answers.currency);
});

//Request for information from API
async function getRequest() {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: API_KEY,
    },
  });

  const data = await response.json();

  if (response.ok) {
    generateCountry(data);
    selectCountry();
    // Hides & disables start button.
    // Prevents multiple GET requests being made.
    //Enables btnNew, btnSubmit, and input field.
    $("#btnStart")
      .prop("disabled", true)
      .hide("fast", function () {
        $("#btnSubmit, #txtGuess").prop("disabled", false);
      });
    $("#loadingStart").hide("fast");
  } else {
    throw new Error(data.error);
  }
}
// Initialises game start.
function startGame() {
  // Runs through each key in object and sets their values to an empty array
  Object.keys(game).forEach(freshGame);

  function freshGame(item) {
    item = [];
  }

  // Set game guesses value to 0, and answer to null
  game.guesses = 0;
  game.answer = null;

  //Runs API for country data.
  getRequest();
}

// Selects a random country from game.country
// Placed in answers.country
function selectCountry() {
  let rndNum = Math.floor(Math.random() * 53);

  answers.country = game.country[rndNum];
  answers.region = game.region[rndNum];
  answers.currency = game.currency[rndNum];
  answers.longitude = game.longitude[rndNum];
  answers.latitude = game.latitude[rndNum];
}

// push country data to arrays within game object
function generateCountry(data) {
  const array = data;
  let countries = game.country;
  let region = game.region;
  let currency = game.currency;
  let longitude = game.longitude;
  let latitude = game.latitude;

  for (let i = 0; i <= 53; i++) {
    //   convert all countries to uppercase for easy validation
    countries.push(array.data.objects[i].names.common.toUpperCase());
    region.push(array.data.objects[i].region);
    longitude.push(array.data.objects[i].coordinates.lng);
    latitude.push(array.data.objects[i].coordinates.lat);

    // If coutry does not have currency listed push 'N/A' in its place
    if (array.data.objects[i].currencies[0] === undefined) {
      currency.push("N/A");
    } else {
      currency.push(array.data.objects[i].currencies[0].code);
    }
  }
}

// Compares user's guess to answer.
//  Stores the values of the guessed country in comparison object.
function compareGuess() {
  // Converts user input to uppercase for comparison
  let x = $("#txtGuess").val().toUpperCase();

  //Loops through game.country array.
  //Once match is found with user input take index of the match.
  // Use that to define the other values in comparison object.
  game.country.forEach(checker);

  function checker(item) {
    let y = game.country.indexOf(item);

    if (x === item.toUpperCase()) {
      comparison.country = game.country[y];
      comparison.region = game.region[y];
      comparison.currency = game.currency[y];
      comparison.longitude = game.longitude[y];
      comparison.latitude = game.latitude[y];
    }
  }

  lngLatDiff();
}

// Calculates the difference between the guessed country and the answer
// Displays it in the DOM.
function lngLatDiff() {
  let a = comparison.longitude - answers.longitude;
  let b = comparison.latitude - answers.latitude;

  $("#txtLongitude").text(a.toFixed(2));
  $("#txtLatitude").text(b.toFixed(2));

  if (a < 0) {
    $("#txtLongitudeDirection").text("Right");
  } else if (a > 0) {
    $("#txtLongitudeDirection").text("Left");
  }

  if (b < 0) {
    $("#txtLatitudeDirection").text("Up");
  } else if (b > 0) {
    $("#txtLatitudeDirection").text("Down");
  }
}

//Jest Exports
// module.exports = { game, startGame, userSubmit };
