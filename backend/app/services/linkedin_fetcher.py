from apify_client import ApifyClient

import os
from dotenv import load_dotenv

load_dotenv()

APIFY_TOKEN = os.getenv("APIFY_TOKEN")


def fetch_jobs():

    client = ApifyClient(APIFY_TOKEN)

    run_input = {
        "jobTitle": [
            "Python Developer",
            "Backend Developer",
            "Software Engineer",
            "Full Stack Developer",
            "FastAPI Developer"
        ],

        "jobLocation": [
            "India"
        ],

        # Last 7 days
        "datePosted": "r604800"
    }

    run = client.actor(
        "valig/linkedin-jobs-scraper"
    ).call(
        run_input=run_input
    )

    dataset_id = run.default_dataset_id

    jobs = (
        client.dataset(dataset_id)
        .list_items()
        .items
    )

    return jobs