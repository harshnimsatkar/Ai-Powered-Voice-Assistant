import datetime
def handle_action(intent, text, entities):
    # Weather
    if intent == "get_weather":
        city = entities.get("city", "Mumbai")
        from app import get_weather
        return get_weather(city)

    # Reminder
    elif intent == "set_reminder":
        from app import set_reminder
        return set_reminder(text)

    # Show reminders
    elif intent == "show_reminder":
        from app import show_reminders
        return show_reminders()

    # Joke
    elif intent == "tell_joke":
        from app import get_joke
        return get_joke()

    # Time
    elif intent == "get_time":
        import datetime, pytz
        from app import YOUR_TIMEZONE
        now = datetime.datetime.now(pytz.timezone(YOUR_TIMEZONE))
        return f"The current time is {now.strftime('%I:%M %p')}."

    # Date
    elif intent == "get_date":
        import datetime
        today = datetime.date.today()
        return f"Today's date is {today.strftime('%B %d, %Y')}."

    return "Sorry, I couldn't process that request."
