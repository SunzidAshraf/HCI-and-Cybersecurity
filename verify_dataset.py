import pandas as pd
import json

print("=" * 60)
print("HCI RESEARCH DATA QUALITY ASSURANCE & VERIFICATION")
print("Supervision Guide QA Checklist & Appendix B/C Validator")
print("=" * 60)

# 1. Load Datasets
df_trials = pd.read_csv(r'c:\Mahi\RA work\bangla-scam-study\data\mock_pilot_data\trial_responses.csv')
df_participants = pd.read_csv(r'c:\Mahi\RA work\bangla-scam-study\data\mock_pilot_data\participants.csv')

print(f"Total Trial Rows Loaded: {len(df_trials)}")
print(f"Total Participant Rows Loaded: {len(df_participants)}")

# 2. Check Required Columns
required_trial_cols = [
    "timestamp_utc", "participant_id", "assigned_condition", "is_practice",
    "display_order", "message_id", "context_category", "true_label",
    "warning_present", "warning_category", "user_choice", "is_unsafe_choice",
    "is_false_rejection", "response_latency_ms", "is_tab_switched", "material_version"
]
assert all(c in df_trials.columns for c in required_trial_cols), "Missing trial columns!"
print("✔ Trial response schema has all 16 required columns.")

# 3. Check Condition Values
assert df_trials["assigned_condition"].isin(["Condition_A", "Condition_B"]).all(), "Invalid condition!"
print("✔ Condition values strictly adhere to ['Condition_A', 'Condition_B'].")

# 4. Check User Choice Categories
assert df_trials["user_choice"].isin(["Proceed", "Verify", "Ignore"]).all(), "Invalid user choice!"
print("✔ User choices strictly adhere to ['Proceed', 'Verify', 'Ignore'].")

# 5. Check Latencies
assert df_trials["response_latency_ms"].ge(0).all(), "Negative reaction latency detected!"
print(f"✔ Reaction times are all valid non-negative numbers (mean: {df_trials['response_latency_ms'].mean():.1f} ms).")

# 6. Experimental Sessions Verification (24 trials per participant)
df_exp = df_trials[~df_trials["is_practice"]]
sizes = df_exp.groupby("participant_id").size()
unique_ids = df_exp.groupby("participant_id")["message_id"].nunique()

for pid in sizes.index:
    assert sizes[pid] == 24, f"Participant {pid} does not have exactly 24 experimental trials!"
    assert unique_ids[pid] == 24, f"Participant {pid} has duplicated message IDs!"
    print(f"✔ Participant {pid}: exactly 24 distinct experimental messages present.")

# 7. Check Warning Categories & Balance per Participant
for pid in df_exp["participant_id"].unique():
    p_df = df_exp[df_exp["participant_id"] == pid]
    w_scam = len(p_df[(p_df["true_label"] == "Scam") & (p_df["warning_present"] == True)])
    u_scam = len(p_df[(p_df["true_label"] == "Scam") & (p_df["warning_present"] == False)])
    w_gen = len(p_df[(p_df["true_label"] == "Genuine") & (p_df["warning_present"] == True)])
    u_gen = len(p_df[(p_df["true_label"] == "Genuine") & (p_df["warning_present"] == False)])

    assert w_scam == 9, f"Expected 9 warned scams, found {w_scam}"
    assert u_scam == 3, f"Expected 3 unwarned scams, found {u_scam}"
    assert w_gen == 3, f"Expected 3 warned genuine, found {w_gen}"
    assert u_gen == 9, f"Expected 9 unwarned genuine, found {u_gen}"
    print(f"✔ Participant {pid}: balanced allocation verified (9 Warned Scam, 3 Unwarned Scam, 3 False Positive, 9 Unwarned Genuine).")

# 8. Check Scoring Derivation
# is_unsafe_choice must be 1 if true_label == 'Scam' and user_choice == 'Proceed', else 0
expected_unsafe = ((df_trials["true_label"] == "Scam") & (df_trials["user_choice"] == "Proceed")).astype(int)
assert (df_trials["is_unsafe_choice"] == expected_unsafe).all(), "Scoring error in is_unsafe_choice!"
print("✔ Primary outcome scoring (is_unsafe_choice) is 100% mathematically consistent.")

# is_false_rejection must be 1 if true_label == 'Genuine' and user_choice == 'Ignore', else 0
expected_false_rej = ((df_trials["true_label"] == "Genuine") & (df_trials["user_choice"] == "Ignore")).astype(int)
assert (df_trials["is_false_rejection"] == expected_false_rej).all(), "Scoring error in is_false_rejection!"
print("✔ Secondary outcome scoring (is_false_rejection) is 100% mathematically consistent.")

# 9. Verify Demographic & Feedback Records
assert len(df_participants) == 2, "Expected 2 participant records"
assert set(df_participants["participant_id"]) == set(df_trials["participant_id"]), "Participant ID mismatch between tables!"
assert df_participants["clarity_rating"].between(1, 5).all(), "Clarity rating out of 1-5 range!"
assert (df_participants["session_status"] == "completed").all(), "Incomplete sessions detected!"
print("✔ Demographics and feedback table is 100% consistent with relational foreign keys.")

print("=" * 60)
print("🎉 ALL DATA QUALITY CHECKS PASSED SUCCESSFULLY!")
print("=" * 60)
