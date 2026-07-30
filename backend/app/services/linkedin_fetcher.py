from apify_client import ApifyClient
import os
from dotenv import load_dotenv

load_dotenv()

APIFY_TOKEN = os.getenv("APIFY_TOKEN")


def fetch_jobs():

    client = ApifyClient(APIFY_TOKEN)

    run_input = {
        "query": "Python Developer",

        "location": "Hyderabad, Telangana, India",

        "timePostedRange": "",

        "jobsToFetch": 50,

        "enrichCompanyDetails": False,

        "contract": False,

        "fullTime": True,

        "partTime": False,

        "temporary": False,

        "volunteer": False,

        "internship": False,

        "internshipLevel": False,

        "entryLevel": True,

        "associate": True,

        "midSeniorLevel": False,

        "director": False,

        "executive": False,

        "onSite": True,

        "remote": True,

        "hybrid": True
    }

    run = client.actor(
        "crawlworks/linkedin-jobs-scraper"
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