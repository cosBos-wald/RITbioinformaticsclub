/* Contact form: sends the message in the background so the page never just spins.
   ------------------------------------------------------------------------------
   To switch to Web3Forms: get a free access key at https://web3forms.com
   (enter bioinformaticsclub@rit.edu; the key is emailed there) and paste it below.
   While it is empty, messages go through FormSubmit instead. */
var WEB3FORMS_ACCESS_KEY = "2fa3a8cd-92b5-4dcc-9342-fda845268a93";

var CLUB_EMAIL = "bioinformaticsclub@rit.edu";
var EMAIL_SUBJECT = "New message from the Bioinformatics Club website";
var TIMEOUT_MS = 45000; // give up after 45 seconds and show the email address instead

$(function () {
  var $form = $("#contact-form");
  var $button = $form.find('button[type="submit"]');
  var $status = $("#form-status");

  function showStatus(text, isError) {
    $status.text(text).css("color", isError ? "#ff8080" : "#66ccff");
  }

  $form.on("submit", function (event) {
    event.preventDefault();

    // honeypot: real people never fill in this hidden field, spam bots do
    if ($form.find('[name="_honey"]').val()) return;

    var name = $("#name").val();
    var email = $("#email").val();
    var message = $("#message").val();

    var request;
    if (WEB3FORMS_ACCESS_KEY) {
      request = {
        url: "https://api.web3forms.com/submit",
        data: {
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: EMAIL_SUBJECT,
          from_name: "Bioinformatics Club website",
          name: name,
          email: email,
          message: message
        }
      };
    } else {
      request = {
        url: "https://formsubmit.co/ajax/" + CLUB_EMAIL,
        data: {
          _subject: EMAIL_SUBJECT,
          _captcha: "false",
          name: name,
          email: email,
          message: message
        }
      };
    }

    $button.prop("disabled", true).text("Sending... please wait");
    showStatus("", false);

    $.ajax({
      url: request.url,
      method: "POST",
      contentType: "application/json",
      dataType: "json",
      data: JSON.stringify(request.data),
      timeout: TIMEOUT_MS
    })
      .done(function (response) {
        // Web3Forms answers success: true; FormSubmit answers success: "true"
        if (response && String(response.success) === "true") {
          showStatus("Thanks! Your message was sent. We'll get back to you soon.", false);
          $form[0].reset();
        } else {
          showStatus("Sorry, your message couldn't be sent. Please email us at " + CLUB_EMAIL + ".", true);
        }
      })
      .fail(function () {
        showStatus("Sorry, your message couldn't be sent. Please email us at " + CLUB_EMAIL + ".", true);
      })
      .always(function () {
        $button.prop("disabled", false).text("Send");
      });
  });
});
