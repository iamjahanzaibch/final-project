import { useMemo, useState } from "react";
import { z } from "zod";
import FormResponse from "../components/FormResponse";

const initialFormData = {
  fullName: "",
  emailAddress: "",
  bookingDate: "",
  attendees: "2",
};

const formSchema = z.object({
  fullName: z.string().trim().min(3, "Enter at least 3 characters.").max(60, "Use 60 characters or fewer."),
  emailAddress: z.string().trim().email("Enter a valid email address."),
  bookingDate: z.string().min(1, "Choose a booking date."),
  attendees: z.coerce.number().int("Enter a whole number.").min(1, "Choose between 1 and 8 attendees.").max(8, "Choose between 1 and 8 attendees."),
});

export default function FormPage() {
  const [formData, setFormData] = useState(initialFormData);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [responseData, setResponseData] = useState(null);
  const [submissionError, setSubmissionError] = useState("");
  const [submittedData, setSubmittedData] = useState(null);

  const today = useMemo(() => {
    const current = new Date();
    const offsetDate = new Date(current.getTime() - current.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 10);
  }, []);

  const validate = (values) => {
    const parseResult = formSchema.safeParse(values);
    const nextErrors = {};

    if (!parseResult.success) {
      for (const issue of parseResult.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
    }

    if (values.bookingDate && values.bookingDate < today) {
      nextErrors.bookingDate = "Booking date cannot be in the past.";
    }

    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate(formData);
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      setResponseData(null);
      setSubmissionError("");
      setSubmittedData(null);
      return;
    }

    const payload = {
      fullName: formData.fullName.trim(),
      emailAddress: formData.emailAddress.trim(),
      bookingDate: formData.bookingDate,
      attendees: Number(formData.attendees),
    };

    setStatus("submitting");
    setSubmissionError("");
    setResponseData(null);
    setSubmittedData(payload);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Server responded with status ${response.status}.`);
      }

      setResponseData({
        statusCode: response.status,
        message: data.message || "Booking saved successfully",
        booking: data.data,
      });
      setStatus("success");
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : "Something went wrong while submitting the booking.");
      setStatus("error");
    }
  };

  const nameError = fieldErrors.fullName;
  const emailError = fieldErrors.emailAddress;
  const dateError = fieldErrors.bookingDate;
  const attendeesError = fieldErrors.attendees;

  return (
    <section className="form-page" aria-labelledby="form-page-title">
      <div className="form-page__top">
        <div className="form-page__hero">
          <span className="hero__eyebrow">Routed booking form</span>
          <h1 id="form-page-title" className="form-page__title">
            Submit a booking request
          </h1>
          <p className="form-page__description">
            This page demonstrates routing, Zod validation, and integration with the backend API to save bookings to
            the database.
          </p>
        </div>

        <form className="form-panel" onSubmit={handleSubmit} noValidate>
          <h2 className="form-panel__title">Booking details</h2>
          <p className="form-panel__lead">Fill in multiple input types. Invalid data is blocked before submission.</p>

          <div className="booking-form">
            <div className="form-field">
              <label className="form-field__label" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                className={`form-field__input ${nameError ? "form-field__input--invalid" : ""}`.trim()}
                placeholder="Amina Hassan"
                value={formData.fullName}
                onChange={handleChange}
                minLength={3}
                maxLength={60}
                required
              />
              <p className="form-field__hint">Use the name that should appear on the reservation.</p>
              {nameError ? <p className="form-field__error">{nameError}</p> : null}
            </div>

            <div className="form-field">
              <label className="form-field__label" htmlFor="emailAddress">
                Email address
              </label>
              <input
                id="emailAddress"
                name="emailAddress"
                type="email"
                className={`form-field__input ${emailError ? "form-field__input--invalid" : ""}`.trim()}
                placeholder="amina@example.com"
                value={formData.emailAddress}
                onChange={handleChange}
                required
              />
              <p className="form-field__hint">We will use this address to contact you about your booking.</p>
              {emailError ? <p className="form-field__error">{emailError}</p> : null}
            </div>

            <div className="form-field">
              <label className="form-field__label" htmlFor="bookingDate">
                Booking date
              </label>
              <input
                id="bookingDate"
                name="bookingDate"
                type="date"
                className={`form-field__input ${dateError ? "form-field__input--invalid" : ""}`.trim()}
                value={formData.bookingDate}
                onChange={handleChange}
                min={today}
                required
              />
              <p className="form-field__hint">Pick today or a future date.</p>
              {dateError ? <p className="form-field__error">{dateError}</p> : null}
            </div>

            <div className="form-field">
              <label className="form-field__label" htmlFor="attendees">
                Number of attendees
              </label>
              <input
                id="attendees"
                name="attendees"
                type="number"
                className={`form-field__input ${attendeesError ? "form-field__input--invalid" : ""}`.trim()}
                value={formData.attendees}
                onChange={handleChange}
                min={1}
                max={8}
                step={1}
                required
              />
              <p className="form-field__hint">Choose between 1 and 8 people.</p>
              {attendeesError ? <p className="form-field__error">{attendeesError}</p> : null}
            </div>

            {status === "submitting" ? (
              <p className="form-panel__status" aria-live="polite">
                Sending booking request to the server...
              </p>
            ) : null}

            {status === "success" ? (
              <p className="form-panel__status form-panel__status--success" aria-live="polite">
                Booking submitted successfully and saved to the database.
              </p>
            ) : null}

            {status === "error" ? (
              <p className="form-panel__status form-panel__status--error" aria-live="assertive">
                {submissionError}
              </p>
            ) : null}

            <div className="form-panel__actions">
              <button className="button button--primary" type="submit" disabled={status === "submitting"}>
                {status === "submitting" ? "Submitting..." : "Submit booking request"}
              </button>
              <button
                className="button button--secondary"
                type="button"
                onClick={() => {
                  setFormData(initialFormData);
                  setFieldErrors({});
                  setStatus("idle");
                  setResponseData(null);
                  setSubmissionError("");
                  setSubmittedData(null);
                }}
              >
                Clear form
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="form-page__response">
        <FormResponse
          status={status}
          submittedData={submittedData}
          responseData={responseData}
          errorMessage={submissionError}
        />
      </div>
    </section>
  );
}
