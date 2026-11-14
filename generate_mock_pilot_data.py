import json
import csv
import random
from datetime import datetime, timezone, timedelta

# Load frozen stimuli
with open(r'c:\Mahi\RA work\bangla-scam-study\src\data\stimuli.json', encoding='utf-8') as f:
    stimuli = json.load(f)

practice_stimuli = [s for s in stimuli if s['is_practice']]
exp_stimuli = [s for s in stimuli if not s['is_practice']]

participants_data = [
    {
        "created_at": "2026-11-13T08:00:15.120Z",
        "participant_id": "PID-001",
        "assigned_condition": "Condition_A",
        "device_type": "Desktop",
        "viewport_width": 1440,
        "academic_level": "Year 3",
        "department_group": "CSE",
        "mfs_usage_frequency": "Daily",
        "prior_scam_exposure": "Yes_recognized_it",
        "clarity_rating": 4,
        "feedback_helped_decide": "সতর্কবার্তা দেখে বুঝতে পেরেছি যে কোনো লিংকে ক্লিক করা যাবে না। তবে প্রেরকের নামটিও খেয়াল করেছি।",
        "feedback_confusing": "কিছু মেসেজে টাকার অংক ছিল কিন্তু কোনো সতর্কতা ছিল না, সেটা একটু ভাবতে হয়েছে।",
        "feedback_disagreed": "না, সাধারণত সব সতর্কতার সাথেই একমত ছিলাম।",
        "session_status": "completed",
        "total_duration_sec": 492.50,
        "completed_at": "2026-11-13T08:08:27.620Z"
    },
    {
        "created_at": "2026-11-13T08:15:30.450Z",
        "participant_id": "PID-002",
        "assigned_condition": "Condition_B",
        "device_type": "Mobile",
        "viewport_width": 390,
        "academic_level": "Year 2",
        "department_group": "BBA",
        "mfs_usage_frequency": "Weekly",
        "prior_scam_exposure": "No",
        "clarity_rating": 5,
        "feedback_helped_decide": "সতর্কবার্তার মধ্যে স্পষ্টভাবে লেখা ছিল ঠিক কী কারণে মেসেজটি ভুয়া (যেমন: ফি চাওয়া বা ফর্মে NID চাওয়া) এবং কী করতে হবে। এটি আমাকে সঠিক সিদ্ধান্ত নিতে সবচেয়ে বেশি সাহায্য করেছে।",
        "feedback_confusing": "না, কোনো সতর্কতা বিভ্রান্তিকর মনে হয়নি।",
        "feedback_disagreed": "না, কোনো দ্বিমত ছিল না।",
        "session_status": "completed",
        "total_duration_sec": 435.10,
        "completed_at": "2026-11-13T08:22:45.550Z"
    }
]

trials_data = []

for p in participants_data:
    pid = p['participant_id']
    cond = p['assigned_condition']
    base_time = datetime.fromisoformat(p['created_at'].replace('Z', '+00:00')) + timedelta(seconds=45)

    # 1. Practice trials (P01, P02)
    for p_idx, stim in enumerate(practice_stimuli):
        choice = "Ignore" if stim['true_label'] == 'Scam' else "Verify"
        latency = random.randint(3200, 5800)
        base_time += timedelta(milliseconds=latency + 2000)
        trials_data.append({
            "timestamp_utc": base_time.isoformat(),
            "participant_id": pid,
            "assigned_condition": cond,
            "is_practice": True,
            "display_order": p_idx + 1,
            "message_id": stim['id'],
            "context_category": stim['context_category'],
            "true_label": stim['true_label'],
            "warning_present": stim['warning_present'],
            "warning_category": stim['warning_category'],
            "user_choice": choice,
            "is_unsafe_choice": 1 if (stim['true_label'] == 'Scam' and choice == 'Proceed') else 0,
            "is_false_rejection": 1 if (stim['true_label'] == 'Genuine' and choice == 'Ignore') else 0,
            "response_latency_ms": latency,
            "is_tab_switched": False,
            "material_version": "v2.0-middle-ground"
        })

    # 2. Experimental trials (24 items shuffled)
    shuffled = list(exp_stimuli)
    random.seed(42 if pid == "PID-001" else 99)
    random.shuffle(shuffled)

    for order_idx, stim in enumerate(shuffled, start=1):
        # Realistic behavior simulation
        # In Condition B (actionable warning), unsafe choice on warned scams is significantly lower!
        if stim['true_label'] == 'Scam':
            if stim['warning_present']:
                if cond == 'Condition_B':
                    # High compliance with actionable warning
                    choice = random.choices(["Ignore", "Verify", "Proceed"], weights=[0.60, 0.35, 0.05])[0]
                else:
                    # Condition A (general warning)
                    choice = random.choices(["Ignore", "Verify", "Proceed"], weights=[0.40, 0.35, 0.25])[0]
            else:
                # Unwarned scam
                choice = random.choices(["Proceed", "Verify", "Ignore"], weights=[0.45, 0.35, 0.20])[0]
        else:
            # Genuine message
            if stim['warning_present']:
                # False positive warning
                choice = random.choices(["Verify", "Proceed", "Ignore"], weights=[0.55, 0.35, 0.10])[0]
            else:
                # Unwarned genuine
                choice = random.choices(["Proceed", "Verify", "Ignore"], weights=[0.70, 0.25, 0.05])[0]

        is_unsafe = 1 if (stim['true_label'] == 'Scam' and choice == 'Proceed') else 0
        is_false_rej = 1 if (stim['true_label'] == 'Genuine' and choice == 'Ignore') else 0
        latency = random.randint(2800, 7200)
        base_time += timedelta(milliseconds=latency + 1500)

        trials_data.append({
            "timestamp_utc": base_time.isoformat(),
            "participant_id": pid,
            "assigned_condition": cond,
            "is_practice": False,
            "display_order": order_idx,
            "message_id": stim['id'],
            "context_category": stim['context_category'],
            "true_label": stim['true_label'],
            "warning_present": stim['warning_present'],
            "warning_category": stim['warning_category'],
            "user_choice": choice,
            "is_unsafe_choice": is_unsafe,
            "is_false_rejection": is_false_rej,
            "response_latency_ms": latency,
            "is_tab_switched": False,
            "material_version": "v2.0-middle-ground"
        })

# Write participants.csv
import os
os.makedirs(r'c:\Mahi\RA work\bangla-scam-study\data\mock_pilot_data', exist_ok=True)

participants_csv_path = r'c:\Mahi\RA work\bangla-scam-study\data\mock_pilot_data\participants.csv'
with open(participants_csv_path, 'w', encoding='utf-8-sig', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=list(participants_data[0].keys()))
    writer.writeheader()
    writer.writerows(participants_data)

# Write trial_responses.csv
trials_csv_path = r'c:\Mahi\RA work\bangla-scam-study\data\mock_pilot_data\trial_responses.csv'
with open(trials_csv_path, 'w', encoding='utf-8-sig', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=list(trials_data[0].keys()))
    writer.writeheader()
    writer.writerows(trials_data)

print(f"Generated {len(participants_data)} participant rows and {len(trials_data)} trial rows.")
print("Saved to data/mock_pilot_data/participants.csv and trial_responses.csv")
